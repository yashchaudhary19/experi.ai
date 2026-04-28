import re
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

# List of regex patterns to catch common expiry date formats on packaging
DATE_PATTERNS = [
    # DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
    r'\b(\d{1,2})[-/.\s](\d{1,2})[-/.\s](\d{4}|\d{2})\b',
    # YYYY/MM/DD or YYYY-MM-DD
    r'\b(\d{4})[-/.\s](\d{1,2})[-/.\s](\d{1,2})\b',
    # MM/YYYY or MM-YYYY or MM.YYYY or MM YYYY
    r'\b(\d{1,2})[-/.\s](\d{4}|\d{2})\b',
    # DD MMM YYYY or DD-MMM-YY
    r'\b(\d{1,2})[-/.\s]([a-zA-Z]{2,9})[-/.\s](\d{4}|\d{2})\b',
    # MMM YYYY or MMM/YY (e.g. JAN 2026 or DE/25)
    r'\b([a-zA-Z]{2,9})[-/.\s](\d{4}|\d{2})\b',
    # "Best Before 12/2026" or "Exp. Date : 16 JAN 2024" or "BB 12.25"
    r'(?i)(?:best before|expiry|exp|use by|bb|date|ed|valid)[:\s,]*([a-zA-Z]{2,9}[-/.\s]\d{2,4}|\d{1,2}[-/.\s][a-zA-Z]{2,9}[-/.\s]\d{2,4}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}|\d{1,2}[-/.]\d{2,4}|\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{2}[-/.]\d{2}|\d{1,2}\s\d{4}|\d{1,2}\s\d{2})',
    # Manufacture date patterns: "MFG: 01/2024" or "MFD 12.23" or "Manu. Date 16 JAN 24"
    r'(?i)(?:mfg|mfd|manu|packed|pkd)[:\s,]*([a-zA-Z]{2,9}[-/.\s]\d{2,4}|\d{1,2}[-/.\s][a-zA-Z]{2,9}[-/.\s]\d{2,4}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}|\d{1,2}[-/.]\d{2,4}|\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{2}[-/.]\d{2}|\d{1,2}\s\d{4}|\d{1,2}\s\d{2})'
]

def detect_manufacture_date(text_lines: list[str]) -> str | None:
    """
    Parses OCR text to find a manufacture date.
    """
    found_dates = []
    full_text = " ".join(text_lines)
    
    # DATE_PATTERNS[5] is the manufacture date pattern
    for match in re.finditer(DATE_PATTERNS[5], full_text):
        date_str = match.group(1)
        parsed_date = _parse_date_string(date_str)
        if parsed_date:
            found_dates.append(parsed_date)

    if not found_dates:
        # Fallback to checking all lines with generic patterns, but manufacture is 
        # usually the oldest date found unlike expiry
        for line in text_lines:
            for pattern in DATE_PATTERNS[:5]:
                for match in re.finditer(pattern, line):
                    parsed_date = _parse_date_string(match.group(0))
                    if parsed_date:
                        found_dates.append(parsed_date)
    
    if not found_dates:
        return None

    # Pick the oldest date for manufacture
    unique_dates = sorted(list(set(found_dates)))
    return unique_dates[0]

def detect_expiry_date(text_lines: list[str]) -> str | None:
    """
    Parses a list of text strings extracted from an image and attempts 
    to find and standardize an expiry date.
    Returns the date as a string in 'YYYY-MM-DD' format, or None if not found.
    """
    found_dates = []
    
    # 1. Try to find dates near explicit "Expiry" type labels
    full_text = " ".join(text_lines)
    logger.info(f"Analyzing text for expiry: {full_text}")
    
    # DATE_PATTERNS[4] is the "labeled" pattern
    for match in re.finditer(DATE_PATTERNS[4], full_text):
        date_str = match.group(1)
        logger.info(f"Found potential labeled date: {date_str}")
        parsed_date = _parse_date_string(date_str)
        if parsed_date:
            logger.info(f"Matched labeled date: {parsed_date}")
            found_dates.insert(0, parsed_date) # Prioritize labeled dates

    # 2. Fallback: Search all lines for any valid date patterns
    for line in text_lines:
        for pattern in DATE_PATTERNS[:5]:
            for match in re.finditer(pattern, line):
                date_str = match.group(0)
                # Skip if it's just a 4 digit year like '2024' without any month context
                if len(date_str) <= 4 and date_str.isdigit():
                    continue
                parsed_date = _parse_date_string(date_str)
                if parsed_date:
                    logger.info(f"Found potential date in lines: {date_str} -> {parsed_date}")
                    found_dates.append(parsed_date)
    
    if not found_dates:
        logger.warning("No expiry date found in OCR text.")
        return None

    # Pick the latest date that is in the future (or the latest date overall if all are past)
    unique_dates = sorted(list(set(found_dates)))
    # If possible, filter for future dates
    now_str = datetime.now().strftime("%Y-%m-%d")
    future_dates = [d for d in unique_dates if d >= now_str]
    
    final_date = future_dates[0] if future_dates else unique_dates[-1]
    logger.info(f"Selected expiry date: {final_date}")
    return final_date


def _parse_date_string(date_str: str) -> str | None:
    """
    Attempts to parse a raw matched date string into the standard YYYY-MM-DD format.
    Manual parsing is used for month names to avoid locale issues with strptime.
    """
    date_str = date_str.lower().strip()
    # Normalize separators
    normalized = re.sub(r'[-/.\s]+', '-', date_str)
    parts = normalized.split('-')
    
    # Month name to number mapping (including 2 and 3 letter versions)
    month_names = {
        'jan': '01', 'feb': '02', 'mar': '03', 'apr': '04', 'may': '05', 'jun': '06',
        'jul': '07', 'aug': '08', 'sep': '09', 'oct': '10', 'nov': '11', 'dec': '12',
        'ja': '01', 'fe': '02', 'ma': '03', 'ap': '04', 'my': '05', 'jn': '06',
        'jl': '07', 'au': '08', 'se': '09', 'oc': '10', 'no': '11', 'de': '12'
    }

    def standardize_year(y_str):
        if len(y_str) == 2:
            return f"20{y_str}"
        return y_str

    def standardize_month(m_str):
        if m_str in month_names:
            return month_names[m_str]
        if m_str.isdigit():
            m_val = int(m_str)
            if 1 <= m_val <= 12:
                return m_str.zfill(2)
        return None

    # Try different combinations based on number of parts
    if len(parts) == 3:
        p1, p2, p3 = parts
        # DD-MM-YYYY or DD-MMM-YYYY
        m = standardize_month(p2)
        if m and p1.isdigit() and p3.isdigit():
            return f"{standardize_year(p3)}-{m}-{p1.zfill(2)}"
        # YYYY-MM-DD
        m = standardize_month(p2)
        if m and p1.isdigit() and p3.isdigit() and len(p1) == 4:
            return f"{p1}-{m}-{p3.zfill(2)}"
        # MM-DD-YYYY (US)
        m = standardize_month(p1)
        if m and p2.isdigit() and p3.isdigit():
            return f"{standardize_year(p3)}-{m}-{p2.zfill(2)}"

    elif len(parts) == 2:
        p1, p2 = parts
        # MM-YYYY or MMM-YYYY
        m = standardize_month(p1)
        if m and p2.isdigit():
            return f"{standardize_year(p2)}-{m}-01"
        # YYYY-MM or YYYY-MMM
        m = standardize_month(p2)
        if m and p1.isdigit():
            return f"{standardize_year(p1)}-{m}-01"
            
    return None
