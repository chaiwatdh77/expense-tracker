"use client";

import { useEffect, useMemo, useState } from "react";
import {
  deleteTransaction as removeTransaction,
  getTransactions,
  type Transaction,
} from "../../lib/transactions";

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("th-TH").format(amount);

const formatDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");

  useEffect(() => {
    getTransactions()
      .then(setTransactions)
      .catch((error) => {
        console.error(error?.message ?? JSON.stringify(error), error?.code);
        alert("โหลดข้อมูลจาก Supabase ไม่สำเร็จ");
      })
      .finally(() => setIsLoaded(true));
  }, []);

  const filteredTransactions = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return transactions
      .filter((item) => filter === "all" || item.type === filter)
      .filter(
        (item) =>
          item.description.toLowerCase().includes(keyword) ||
          item.category.toLowerCase().includes(keyword)
      )
      .sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  }, [transactions, filter, search]);

  const deleteTransaction = async (id: number) => {
    if (!window.confirm("ต้องการลบรายการนี้หรือไม่?")) return;

    try {
      await removeTransaction(id);
      setTransactions((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error(error);
      alert("ลบรายการไม่สำเร็จ");
    }
  };

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  if (!isLoaded) {
    return (
      <main className="transactions-page">
        <p>กำลังโหลดข้อมูล...</p>
      </main>
    );
  }

  return (
    <main className="transactions-page">
      {/* HEADER */}
      <header className="transactions-header">
        <div>
          <p className="page-label">TRANSACTIONS</p>

          <h1>รายการทั้งหมด</h1>

          <p>ตรวจสอบและจัดการรายรับรายจ่ายของคุณ</p>
        </div>

        <a href="/" className="back-button">
          ← Dashboard
        </a>
      </header>

      {/* SUMMARY */}
      <section className="transaction-summary">
        <div className="mini-card">
          <span>รายการทั้งหมด</span>
          <strong>{transactions.length}</strong>
        </div>

        <div className="mini-card income-mini">
          <span>รายรับ</span>
          <strong>+฿{formatMoney(totalIncome)}</strong>
        </div>

        <div className="mini-card expense-mini">
          <span>รายจ่าย</span>
          <strong>-฿{formatMoney(totalExpense)}</strong>
        </div>
      </section>

      {/* FILTER */}
      <section className="transaction-panel">
        <div className="toolbar">
          <div className="search-box">
            <span>⌕</span>

            <input
              type="text"
              placeholder="ค้นหารายการหรือหมวดหมู่..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-buttons">
            <button
              type="button"
              className={filter === "all" ? "filter active" : "filter"}
              onClick={() => setFilter("all")}
            >
              ทั้งหมด
            </button>

            <button
              type="button"
              className={
                filter === "income"
                  ? "filter active income-active"
                  : "filter"
              }
              onClick={() => setFilter("income")}
            >
              รายรับ
            </button>

            <button
              type="button"
              className={
                filter === "expense"
                  ? "filter active expense-active"
                  : "filter"
              }
              onClick={() => setFilter("expense")}
            >
              รายจ่าย
            </button>
          </div>
        </div>

        {/* TRANSACTIONS */}
        <div className="transactions-table">
          <div className="table-header">
            <span>รายการ</span>
            <span>หมวดหมู่</span>
            <span>วันที่</span>
            <span>จำนวนเงิน</span>
            <span></span>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="no-results">
              <div>ไม่พบรายการ</div>
              <p>ลองเปลี่ยนคำค้นหาหรือ Filter</p>
            </div>
          ) : (
            filteredTransactions.map((item) => (
              <div className="table-row" key={item.id}>
                <div className="transaction-name">
                  <div
                    className={`transaction-symbol ${
                      item.type === "income"
                        ? "symbol-income"
                        : "symbol-expense"
                    }`}
                  >
                    {item.type === "income" ? "↗" : "↘"}
                  </div>

                  <div>
                    <strong>{item.description}</strong>

                    <small>
                      {item.type === "income" ? "รายรับ" : "รายจ่าย"}
                    </small>
                  </div>
                </div>

                <div className="category">{item.category}</div>

                <div className="date">{formatDate(item.date)}</div>

                <div
                  className={`amount ${
                    item.type === "income"
                      ? "amount-income"
                      : "amount-expense"
                  }`}
                >
                  {item.type === "income" ? "+" : "-"}฿
                  {formatMoney(item.amount)}
                </div>

                <button
                  type="button"
                  className="delete"
                  onClick={() => deleteTransaction(item.id)}
                  title="ลบรายการ"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        {/* RESULT COUNT */}
        <div className="result-count">
          แสดง {filteredTransactions.length} จาก {transactions.length} รายการ
        </div>
      </section>
    </main>
  );
}