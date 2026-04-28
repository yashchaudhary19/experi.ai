import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export const generateQuickRecipes = async (productName: string): Promise<Array<{
  title: string;
  ingredients: string[];
  instructions: string[];
  prepTime: number;
}>> => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `Create 3 quick recipes (under 10 minutes preparation time) using ${productName}. 
    Format the response as a JSON array with each recipe having: title, ingredients (array), instructions (array), and prepTime (in minutes).
    Keep instructions simple and concise. All recipes must be actually possible to make in under 10 minutes.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    try {
      const recipes = JSON.parse(text);
      return recipes.map((recipe: any) => ({
        title: recipe.title,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions,
        prepTime: recipe.prepTime
      }));
    } catch (error) {
      console.error('Error parsing Gemini response:', error);
      return [];
    }
  } catch (error) {
    console.error('Error generating recipes:', error);
    return [];
  }
};