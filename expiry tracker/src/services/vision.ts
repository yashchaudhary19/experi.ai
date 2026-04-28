const detectText = async (imageBase64: string): Promise<string> => {
  try {
    const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${import.meta.env.VITE_GOOGLE_CLOUD_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            image: {
              content: imageBase64.split(',')[1]
            },
            features: [
              {
                type: 'TEXT_DETECTION'
              }
            ]
          }
        ]
      })
    });

    const data = await response.json();
    
    if (!data.responses?.[0]?.textAnnotations?.[0]?.description) {
      throw new Error('No text detected');
    }

    return data.responses[0].textAnnotations[0].description;
  } catch (error) {
    console.error('Error detecting text:', error);
    throw error;
  }
};

export const extractExpiryDate = async (imageBase64: string): Promise<Date | null> => {
  try {
    const detectedText = await detectText(imageBase64);
    
    // Common date formats regex
    const dateRegex = /(\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})|(\d{4}[-/.]\d{1,2}[-/.]\d{1,2})/g;
    const matches = detectedText.match(dateRegex);

    if (!matches) return null;

    // Parse and validate dates
    const possibleDates = matches
      .map(match => {
        const date = new Date(match);
        return isNaN(date.getTime()) ? null : date;
      })
      .filter(date => date !== null) as Date[];

    if (possibleDates.length === 0) return null;

    // Return the furthest future date as it's likely the expiry
    return new Date(Math.max(...possibleDates.map(d => d.getTime())));
  } catch (error) {
    console.error('Error extracting expiry date:', error);
    return null;
  }
};