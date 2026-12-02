/** Generated from openapi.json with openapi-typescript. Do not edit manually. */
export type Nutrition = { calories: string; proteins: string; fats: string; carbs: string };
export type User = { id: string; phone: string; first_name: string | null; last_name: string | null; middle_name: string | null; gender: string | null; height: string | null; weight: string | null; timezone: string; avatar_url: string | null; daily_calories_goal: string | null; daily_proteins_goal: string | null; daily_fats_goal: string | null; daily_carbs_goal: string | null; created_at: string; updated_at: string };
export type AuthResponse = { access_token: string; token_type: string; user: User };
export type DiaryEntry = { id: string; food_id: string | null; recipe_id: string | null; quantity_grams: string; nutrition: Nutrition };
export type Meal = { id: string; name: string; description?: string | null; icon?: string | null; color?: string | null; sort_order: number; entries?: DiaryEntry[]; nutrition?: Nutrition };
export type DiaryDay = { id: string; date: string; meals?: Meal[]; nutrition: Nutrition; goals: Record<string, string | null>; remaining: Record<string, string | null> };
export type Food = { id: string; user_id: string; name: string; description?: string | null; image_url?: string | null; icon?: string | null; color?: string | null; calories_per_100g: string; proteins_per_100g: string; fats_per_100g: string; carbs_per_100g: string; created_at: string; updated_at: string };
export type FoodPage = { items: Food[]; offset: number; limit: number };
export type Ingredient = { id: string; food_id?: string | null; recipe_id?: string | null; quantity_grams: string; food?: Food | null };
export type Recipe = { id: string; user_id: string; name: string; description?: string | null; image_url?: string | null; icon?: string | null; color?: string | null; total_weight: string; created_at: string; updated_at: string; ingredients?: Ingredient[]; nutrition: Nutrition; nutrition_per_100g: Record<string, string> };
export type RecipePage = { items: Recipe[]; offset: number; limit: number };
