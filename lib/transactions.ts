import { supabase } from "./supabase";

export type Transaction = {
  id: number;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  /** Local calendar date in YYYY-MM-DD format. */
  date: string;
};

export function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type Row = {
  id: number;
  type: "income" | "expense";
  amount: number | string;
  category: string;
  description: string;
  date: string;
};

const toTransaction = (row: Row): Transaction => ({
  id: row.id,
  type: row.type,
  amount: Number(row.amount),
  category: row.category,
  description: row.description,
  date: row.date,
});

export async function getTransactions(): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from("transactions")
    .select("id,type,amount,category,description,date")
    .order("date", { ascending: false })
    .order("id", { ascending: false });
  if (error) throw error;
  return (data as Row[]).map(toTransaction);
}

export async function addTransaction(
  input: Omit<Transaction, "id">
): Promise<Transaction> {
  const { data, error } = await supabase
    .from("transactions")
    .insert(input)
    .select("id,type,amount,category,description,date")
    .single();
  if (error) throw error;
  return toTransaction(data as Row);
}

export async function deleteTransaction(id: number): Promise<void> {
  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) throw error;
}
