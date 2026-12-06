"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addTransaction,
  deleteTransaction,
  getLocalDateString,
  getTransactions,
  type Transaction,
} from "../lib/transactions";

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formType, setFormType] =
    useState<"income" | "expense">("expense");

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  // =========================
  // โหลดข้อมูล
  // =========================
  useEffect(() => {
    getTransactions()
      .then(setTransactions)
      .catch((error) => {
        console.error(error?.message ?? JSON.stringify(error), error?.code);
        alert("โหลดข้อมูลจาก Supabase ไม่สำเร็จ");
      })
      .finally(() => setIsLoaded(true));
  }, []);

  // =========================
  // คำนวณรายรับ
  // =========================
  const income = useMemo(() => {
    return transactions
      .filter((transaction) => transaction.type === "income")
      .reduce(
        (total, transaction) => total + transaction.amount,
        0
      );
  }, [transactions]);

  // =========================
  // คำนวณรายจ่าย
  // =========================
  const expense = useMemo(() => {
    return transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce(
        (total, transaction) => total + transaction.amount,
        0
      );
  }, [transactions]);

  // =========================
  // ยอดคงเหลือ
  // =========================
  const balance = income - expense;

  // =========================
  // หมวดหมู่รายจ่าย
  // =========================
  const expenseCategories = useMemo(() => {
    const result: Record<string, number> = {};

    transactions
      .filter((transaction) => transaction.type === "expense")
      .forEach((transaction) => {
        result[transaction.category] =
          (result[transaction.category] || 0) +
          transaction.amount;
      });

    return Object.entries(result)
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => ({
        category,
        amount,
      }));
  }, [transactions]);

  // =========================
  // เพิ่มรายการ
  // =========================
  const handleAddTransaction = async () => {
    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      alert("กรุณากรอกจำนวนเงิน");
      return;
    }

    if (!category.trim()) {
      alert("กรุณากรอกหมวดหมู่");
      return;
    }

    if (!description.trim()) {
      alert("กรุณากรอกรายละเอียด");
      return;
    }

    try {
      const created = await addTransaction({
        type: formType,
        amount: Number(amount),
        category: category.trim(),
        description: description.trim(),
        date: getLocalDateString(),
      });
      setTransactions((prev) => [created, ...prev]);
    } catch (error) {
      console.error(error);
      alert("บันทึกรายการไม่สำเร็จ");
      return;
    }

    setAmount("");
    setCategory("");
    setDescription("");
    setFormType("expense");
    setIsModalOpen(false);
  };

  // =========================
  // ลบรายการ
  // =========================
  const handleDelete = async (id: number) => {
    if (!window.confirm("ต้องการลบรายการนี้หรือไม่?")) return;

    try {
      await deleteTransaction(id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error(error);
      alert("ลบรายการไม่สำเร็จ");
    }
  };

  // =========================
  // Loading
  // =========================
  if (!isLoaded) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-container">
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">

        {/* =========================
            HEADER
        ========================= */}
        <header className="dashboard-header">

          <div>
            <h1>Expense Tracker</h1>

            <p>
              จัดการรายรับรายจ่ายของคุณ
            </p>
          </div>

          <div className="header-actions">

            {/* ปุ่มไป Transactions */}
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                window.location.href =
                  "/transactions";
              }}
            >
              Transactions →
            </button>

            {/* ปุ่มเพิ่มรายการ */}
            <button
              type="button"
              className="primary-button"
              onClick={() =>
                setIsModalOpen(true)
              }
            >
              + เพิ่มรายการ
            </button>

          </div>

        </header>

        {/* =========================
            SUMMARY
        ========================= */}
        <section className="summary-grid">

          <div className="summary-card balance-card">

            <span>
              ยอดคงเหลือ
            </span>

            <h2>
              ฿{balance.toLocaleString()}
            </h2>

            <p>
              รายรับ - รายจ่าย
            </p>

          </div>

          <div className="summary-card income-card">

            <span>
              รายรับ
            </span>

            <h2>
              ฿{income.toLocaleString()}
            </h2>

            <p>
              เงินที่ได้รับทั้งหมด
            </p>

          </div>

          <div className="summary-card expense-card">

            <span>
              รายจ่าย
            </span>

            <h2>
              ฿{expense.toLocaleString()}
            </h2>

            <p>
              เงินที่ใช้ไปทั้งหมด
            </p>

          </div>

        </section>

        {/* =========================
            DASHBOARD GRID
        ========================= */}
        <section className="dashboard-grid">

          {/* รายการล่าสุด */}
          <div className="dashboard-card">

            <div className="card-header">

              <div>
                <h3>
                  รายการล่าสุด
                </h3>

                <p>
                  รายการรายรับรายจ่ายล่าสุด
                </p>
              </div>

              {/* ไป Transactions */}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  window.location.href =
                    "/transactions";
                }}
              >
                ดูทั้งหมด →
              </button>

            </div>

            <div className="transaction-list">

              {transactions.length === 0 ? (

                <div className="empty-state">
                  ยังไม่มีรายการ
                </div>

              ) : (

                transactions
                  .slice(0, 5)
                  .map((transaction) => (

                    <div
                      className="transaction-item"
                      key={transaction.id}
                    >

                      <div className="transaction-info">

                        <div
                          className={`transaction-icon ${
                            transaction.type
                          }`}
                        >
                          {transaction.type ===
                          "income"
                            ? "↓"
                            : "↑"}
                        </div>

                        <div>

                          <strong>
                            {transaction.description}
                          </strong>

                          <span>
                            {transaction.category}
                            {" • "}
                            {transaction.date}
                          </span>

                        </div>

                      </div>

                      <div className="transaction-right">

                        <strong
                          className={
                            transaction.type ===
                            "income"
                              ? "income-text"
                              : "expense-text"
                          }
                        >
                          {transaction.type ===
                          "income"
                            ? "+"
                            : "-"}
                          ฿
                          {transaction.amount.toLocaleString()}
                        </strong>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() =>
                            handleDelete(
                              transaction.id
                            )
                          }
                        >
                          ลบ
                        </button>

                      </div>

                    </div>

                  ))

              )}

            </div>

          </div>

          {/* ภาพรวมการเงิน */}
          <div className="dashboard-card">

            <div className="card-header">

              <div>

                <h3>
                  ภาพรวมการเงิน
                </h3>

                <p>
                  สรุปข้อมูลทั้งหมด
                </p>

              </div>

            </div>

            <div className="overview-list">

              <div className="overview-row">

                <span>
                  รายรับทั้งหมด
                </span>

                <strong className="income-text">
                  +฿{income.toLocaleString()}
                </strong>

              </div>

              <div className="overview-row">

                <span>
                  รายจ่ายทั้งหมด
                </span>

                <strong className="expense-text">
                  -฿{expense.toLocaleString()}
                </strong>

              </div>

              <div className="overview-row total-row">

                <span>
                  ยอดคงเหลือ
                </span>

                <strong>
                  ฿{balance.toLocaleString()}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* =========================
            EXPENSE CATEGORIES
        ========================= */}
        <section className="dashboard-card category-card">

          <div className="card-header">

            <div>

              <h3>
                วิเคราะห์รายจ่าย
              </h3>

              <p>
                รายจ่ายแยกตามหมวดหมู่
              </p>

            </div>

          </div>

          {expenseCategories.length === 0 ? (

            <div className="empty-state">
              ยังไม่มีข้อมูลรายจ่าย
            </div>

          ) : (

            <div className="category-list">

              {expenseCategories.map(
                ({ category, amount }) => {

                  const percentage =
                    expense > 0
                      ? (amount / expense) * 100
                      : 0;

                  return (
                    <div
                      className="category-row"
                      key={category}
                    >

                      <div className="category-info">

                        <div>

                          <strong>
                            {category}
                          </strong>

                          <span>
                            ฿
                            {amount.toLocaleString()}
                          </span>

                        </div>

                        <strong>
                          {percentage.toFixed(0)}%
                        </strong>

                      </div>

                      <div className="category-progress">

                        <div
                          className="category-progress-fill"
                          style={{
                            width:
                              `${percentage}%`,
                          }}
                        />

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          )}

        </section>

        {/* =========================
            QUICK ACTIONS
        ========================= */}
        <section className="quick-actions">

          <button
            type="button"
            className="quick-action income"
            onClick={() => {

              setFormType("income");

              setIsModalOpen(true);

            }}
          >

            <span>
              ＋
            </span>

            <div>

              <strong>
                เพิ่มรายรับ
              </strong>

              <small>
                บันทึกเงินที่ได้รับ
              </small>

            </div>

          </button>

          <button
            type="button"
            className="quick-action expense"
            onClick={() => {

              setFormType("expense");

              setIsModalOpen(true);

            }}
          >

            <span>
              −
            </span>

            <div>

              <strong>
                เพิ่มรายจ่าย
              </strong>

              <small>
                บันทึกเงินที่ใช้
              </small>

            </div>

          </button>

        </section>

      </div>

      {/* =========================
          MODAL
      ========================= */}
      {isModalOpen && (

        <div
          className="modal-overlay"
          onClick={() =>
            setIsModalOpen(false)
          }
        >

          <div
            className="modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>

                <h2>
                  {formType === "income"
                    ? "เพิ่มรายรับ"
                    : "เพิ่มรายจ่าย"}
                </h2>

                <p>
                  บันทึกรายการใหม่
                </p>

              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() =>
                  setIsModalOpen(false)
                }
              >
                ×
              </button>

            </div>

            {/* ประเภท */}
            <div className="form-group">

              <label>
                ประเภท
              </label>

              <div className="type-buttons">

                <button
                  type="button"
                  className={
                    formType === "income"
                      ? "type-button active-income"
                      : "type-button"
                  }
                  onClick={() =>
                    setFormType("income")
                  }
                >
                  รายรับ
                </button>

                <button
                  type="button"
                  className={
                    formType === "expense"
                      ? "type-button active-expense"
                      : "type-button"
                  }
                  onClick={() =>
                    setFormType("expense")
                  }
                >
                  รายจ่าย
                </button>

              </div>

            </div>

            {/* จำนวนเงิน */}
            <div className="form-group">

              <label>
                จำนวนเงิน
              </label>

              <input
                type="number"
                placeholder="0"
                value={amount}
                onChange={(event) =>
                  setAmount(event.target.value)
                }
              />

            </div>

            {/* หมวดหมู่ */}
            <div className="form-group">

              <label>
                หมวดหมู่
              </label>

              <input
                type="text"
                placeholder="เช่น อาหาร"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
              />

            </div>

            {/* รายละเอียด */}
            <div className="form-group">

              <label>
                รายละเอียด
              </label>

              <input
                type="text"
                placeholder="เช่น ข้าวกลางวัน"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
              />

            </div>

            {/* ปุ่ม */}
            <div className="modal-actions">

              <button
                type="button"
                className="cancel-button"
                onClick={() =>
                  setIsModalOpen(false)
                }
              >
                ยกเลิก
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={handleAddTransaction}
              >
                บันทึกรายการ
              </button>

            </div>

          </div>

        </div>

      )}

    </main>
  );
}