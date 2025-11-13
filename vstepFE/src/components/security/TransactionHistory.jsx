import React, { useEffect, useState } from "react";
import {
  getTransactionsByUserId,
  getRefundLogByUserId,
} from "../../services/transactionService";
import { format, startOfDay, endOfDay } from "date-fns";
import { ArrowDownCircle, ArrowUpCircle, Loader2 } from "lucide-react";
import "../../assets/styles/TransactionHistory.css";

const TransactionHistory = ({ userId }) => {
  const [allTransactions, setAllTransactions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: "",
    fromDate: "",
    toDate: "",
  });

  const [expandedTxnId, setExpandedTxnId] = useState(null);
  const [refundDetails, setRefundDetails] = useState({});

  useEffect(() => {
    if (!userId) return;

    (async () => {
      try {
        const data = await getTransactionsByUserId(userId);
        const allTxns = data.transactions || [];

        setAllTransactions(allTxns);

        // Set default date range to last 7 days
        const now = new Date();
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 7);

        setFilters((prev) => ({
          ...prev,
          fromDate: format(sevenDaysAgo, "yyyy-MM-dd"),
          toDate: format(now, "yyyy-MM-dd"),
        }));
      } catch (err) {
        console.error("Error loading transactions:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [userId]);

  useEffect(() => {
    const { status, fromDate, toDate } = filters;

    let filteredTxns = [...allTransactions];

    if (status) {
      filteredTxns = filteredTxns.filter((txn) => txn.status === status);
    }

    if (fromDate) {
      const from = startOfDay(new Date(fromDate));
      filteredTxns = filteredTxns.filter(
        (txn) => new Date(txn.createdAt) >= from
      );
    }

    if (toDate) {
      const to = endOfDay(new Date(toDate));
      filteredTxns = filteredTxns.filter(
        (txn) => new Date(txn.createdAt) <= to
      );
    }

    setFiltered(filteredTxns);
  }, [filters, allTransactions]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const groupByDate = (transactions) => {
    const grouped = {};

    transactions.forEach((txn) => {
      const dateKey = format(new Date(txn.createdAt), "yyyy-MM-dd");
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(txn);
    });

    return Object.entries(grouped).sort(
      (a, b) => new Date(b[0]) - new Date(a[0])
    );
  };

  const toggleRefundDetail = async (txnId) => {
    if (expandedTxnId === txnId) {
      setExpandedTxnId(null);
      return;
    }

    try {
      const res = await getRefundLogByUserId(userId);
      const refundlogs = res.refundlogs || [];
      const matched = refundlogs.find((log) => log.transaction_id === txnId);

      if (matched) {
        setRefundDetails((prev) => ({
          ...prev,
          [txnId]: matched,
        }));
      }

      setExpandedTxnId(txnId);
    } catch (err) {
      console.error("❌ Failed to fetch refund details:", err);
    }
  };

  if (loading)
    return (
      <div className="loading-state">
        <Loader2 className="animate-spin mr-2" />
        Retrieving data. Kindly await...
      </div>
    );

  return (
    <div className="transaction-container">
      <div className="filter-bar flex gap-4 flex-wrap items-center mb-4 bg-white p-4 rounded-xl shadow-sm border">
        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition">
          <option value="">All status</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="refunded">Refunded</option>
        </select>
        <input
          type="date"
          name="fromDate"
          value={filters.fromDate}
          onChange={handleFilterChange}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
        />
        <input
          type="date"
          name="toDate"
          value={filters.toDate}
          onChange={handleFilterChange}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          No matching transaction records found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Remitted</th>
                <th>Status</th>
                <th>Description</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {groupByDate(filtered).map(([date, txns]) => (
                <React.Fragment key={date}>
                  <tr className="date-header">
                    <td colSpan="5" className="group-date">
                      📅 {format(new Date(date), "dd/MM/yyyy")} — {txns.length}{" "}
                      transaction(s)
                    </td>
                  </tr>
                  {txns.map((txn) => {
                    const isIncome = txn.transaction_type === "payment";
                    const Icon = isIncome ? ArrowDownCircle : ArrowUpCircle;
                    const isRefunded = txn.status === "refunded";

                    // Ensure createdAt is valid before formatting
                    const timeDisplay = txn.createdAt
                      ? format(new Date(txn.createdAt), "HH:mm")
                      : "-";

                    return (
                      <React.Fragment key={txn._id}>
                        <tr
                          className={
                            isRefunded ? "refunded-row cursor-pointer" : ""
                          }
                          onClick={() =>
                            isRefunded && toggleRefundDetail(txn._id)
                          }>
                          <td className="transaction-type">
                            <Icon
                              size={18}
                              className={
                                isIncome ? "text-green-500" : "text-red-500"
                              }
                            />
                            {txn.transaction_type}
                          </td>
                          <td className="transaction-amount">
                            {txn.amount.toLocaleString()} VND
                          </td>
                          <td className="transaction-status">
                            <span
                              className={
                                txn.status === "completed"
                                  ? "status-success"
                                  : txn.status === "pending"
                                  ? "status-pending"
                                  : txn.status === "refunded"
                                  ? "status-failed"
                                  : "status-refunded"
                              }>
                              {txn.status}
                            </span>
                          </td>
                          <td className="transaction-description">
                            {txn.description || "-"}
                          </td>
                          <td className="transaction-time">
                            {timeDisplay}
                          </td>
                        </tr>
                        {expandedTxnId === txn._id &&
                          refundDetails[txn._id] && (
                            <tr className="refund-note-row">
                              <td colSpan="5" className="refund-note">
                                <strong>Refund Info:</strong>
                                <ul className="refund-detail-list">
                                  <li>
                                    <strong>Refunded Amount:</strong>{" "}
                                    {refundDetails[
                                      txn._id
                                    ].refunded_amount?.toLocaleString() ||
                                      "N/A"}{" "}
                                    VND
                                  </li>
                                  <li>
                                    <strong>Failed Steps:</strong>{" "}
                                    {refundDetails[txn._id].failed_steps ??
                                      "N/A"}
                                  </li>
                                  <li>
                                    <strong>Completed Steps:</strong>{" "}
                                    {refundDetails[txn._id].completed_steps ??
                                      "N/A"}
                                  </li>
                                  <li>
                                    <strong>Processed At:</strong>{" "}
                                    {refundDetails[txn._id].processed_at
                                      ? format(
                                          new Date(
                                            refundDetails[txn._id].processed_at
                                          ),
                                          "dd/MM/yyyy HH:mm"
                                        )
                                      : "N/A"}
                                  </li>
                                  {refundDetails[txn._id].reason && (
                                    <li>
                                      <strong>Reason:</strong>{" "}
                                      {refundDetails[txn._id].reason}
                                    </li>
                                  )}
                                </ul>
                              </td>
                            </tr>
                          )}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;