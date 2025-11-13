const moment = require("moment-timezone");
const SystemRevenue = require("../models/SystemRevenue");
const mongoose = require("mongoose");
const Transactions = mongoose.model(
  "collection_user_transactions",
  new mongoose.Schema({}, { strict: false })
);

// 👉 Hàm logic thuần (dùng được cho cronjob hoặc Express)
async function calculateDailyRevenueLogic() {
  try {
    const pipeline = [
      // 1. Lọc giao dịch hợp lệ
      {
        $match: {
          transaction_type: "payment",
          created_at: {
            $exists: true,
          },
        },
      },
      // 2. Format ngày
      {
        $addFields: {
          created_date: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: {
                $toDate: "$created_at",
              },
              timezone: "Asia/Ho_Chi_Minh",
            },
          },
        },
      },
      // 3. Gom theo ngày và tính tổng doanh thu
      {
        $group: {
          _id: "$created_date",
          total_amount: {
            $sum: "$amount",
          },
        },
      },
      {
        $lookup: {
          from: "refundlogs",
          let: {
            dateStr: "$_id",
          },
          pipeline: [
            {
              $addFields: {
                processed_date: {
                  $dateToParts: {
                    date: "$processed_at",
                    timezone: "Asia/Ho_Chi_Minh",
                  },
                },
              },
            },
            {
              $addFields: {
                processed_date_str: {
                  $concat: [
                    {
                      $toString: "$processed_date.year",
                    },
                    "-",
                    {
                      $cond: [
                        {
                          $lt: ["$processed_date.month", 10],
                        },
                        {
                          $concat: [
                            "0",
                            {
                              $toString: "$processed_date.month",
                            },
                          ],
                        },
                        {
                          $toString: "$processed_date.month",
                        },
                      ],
                    },
                    "-",
                    {
                      $cond: [
                        {
                          $lt: ["$processed_date.day", 10],
                        },
                        {
                          $concat: [
                            "0",
                            {
                              $toString: "$processed_date.day",
                            },
                          ],
                        },
                        {
                          $toString: "$processed_date.day",
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              $match: {
                $expr: {
                  $eq: ["$processed_date_str", "$$dateStr"],
                },
              },
            },
          ],
          as: "refund_logs",
        },
      },
      // 4. Tính system và admin share, unit share
      {
        $addFields: {
          date: "$_id",
          total_refunded: {
            $sum: "$refund_logs.refunded_amount",
          },
          system_share_gross: {
            $subtract: [
              {
                $multiply: ["$total_amount", 0.9],
              },
              {
                $ifNull: [
                  {
                    $sum: "$refund_logs.refunded_amount",
                  },
                  0,
                ],
              },
            ],
          },
          admin_share_gross: {
            $multiply: ["$total_amount", 0.1],
          },
          role_share_unit: {
            $divide: [
              {
                $multiply: ["$total_amount", 0.1],
              },
              5.1,
            ],
          },
        },
      },
      // 5. Phân bổ gross cho từng role
      {
        $addFields: {
          share_breakdown: [
            {
              role: "superadmin",
              gross: {
                $round: [
                  {
                    $multiply: ["$role_share_unit", 1.05],
                  },
                  0,
                ],
              },
            },
            {
              role: "supervisor",
              gross: {
                $round: [
                  {
                    $multiply: ["$role_share_unit", 1.05],
                  },
                  0,
                ],
              },
            },
            {
              role: "admin",
              gross: {
                $round: ["$role_share_unit", 0],
              },
            },
            {
              role: "inspector_1",
              gross: {
                $round: ["$role_share_unit", 0],
              },
            },
            {
              role: "inspector_2",
              gross: {
                $subtract: [
                  "$admin_share_gross",
                  {
                    $sum: [
                      {
                        $round: [
                          {
                            $multiply: ["$role_share_unit", 1.05],
                          },
                          0,
                        ],
                      },
                      {
                        $round: [
                          {
                            $multiply: ["$role_share_unit", 1.05],
                          },
                          0,
                        ],
                      },
                      {
                        $round: ["$role_share_unit", 0],
                      },
                      {
                        $round: ["$role_share_unit", 0],
                      },
                    ],
                  },
                ],
              },
            },
          ],
        },
      },
      // 6. Tính tax và net_income theo biểu lũy tiến (giảm trừ 11 triệu)
      {
        $addFields: {
          share_breakdown: {
            $map: {
              input: "$share_breakdown",
              as: "s",
              in: {
                // Sử dụng $let để định nghĩa biến và tính toán một lần
                $let: {
                  vars: {
                    // Định nghĩa thu nhập gộp và thu nhập tính thuế một lần
                    v_gross: "$$s.gross",
                    v_taxable: {
                      $max: [
                        0,
                        {
                          $subtract: ["$$s.gross", 11000000],
                        },
                      ],
                    },
                  },
                  in: {
                    // Sử dụng $let lồng nhau để tính thuế dựa trên các biến trên
                    $let: {
                      vars: {
                        // Tính thuế dựa trên biến v_taxable đã được chuẩn hóa
                        v_tax: {
                          $switch: {
                            branches: [
                              // QUAN TRỌNG: Nếu thu nhập tính thuế <= 0, thuế = 0
                              {
                                case: {
                                  $lte: ["$$v_taxable", 0],
                                },
                                then: 0,
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 5000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $multiply: ["$$v_taxable", 0.05],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 10000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.1],
                                        },
                                        250000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 18000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.15],
                                        },
                                        750000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 32000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.2],
                                        },
                                        1650000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 52000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.25],
                                        },
                                        3250000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 80000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.3],
                                        },
                                        5850000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                            ],
                            default: {
                              $round: [
                                {
                                  $subtract: [
                                    {
                                      $multiply: ["$$v_taxable", 0.35],
                                    },
                                    9850000,
                                  ],
                                },
                                0,
                              ],
                            },
                          },
                        },
                      },
                      // Tạo object output cuối cùng từ các biến đã tính
                      in: {
                        role: "$$s.role",
                        gross: "$$v_gross",
                        taxable_income: "$$v_taxable",
                        tax: "$$v_tax",
                        net_income: {
                          $subtract: ["$$v_gross", "$$v_tax"],
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      // 7. Kiểm tra tổng gross và chuẩn hóa ID
      {
        $addFields: {
          share_total_check: {
            $sum: "$share_breakdown.gross",
          },
          _id: {
            $concat: [
              "revenue_",
              {
                $replaceAll: {
                  input: "$_id",
                  find: "-",
                  replacement: "_",
                },
              },
            ],
          },
        },
      },
      // 8. Xuất kết quả
      {
        $project: {
          _id: 0, // Loại bỏ _id cũ khỏi output để merge dùng key "date"
          date: 1,
          total_refunded: 1,
          total_amount: 1,
          system_share_gross: 1,
          admin_share_gross: 1,
          share_breakdown: 1,
          share_total_check: 1,
        },
      },
      // 9. Ghi vào collection (ĐÃ SỬA LỖI)
      {
        $merge: {
          into: "collection_system_revenue",
          on: "date", // Sử dụng trường date làm khóa duy nhất
          // Sử dụng pipeline để chỉ định rõ các trường cần cập nhật
          whenMatched: [
            {
              $set: {
                // $$new là biến hệ thống trỏ đến tài liệu mới từ pipeline
                date: "$$new.date",
                total_refunded: "$$new.total_refunded",
                total_amount: "$$new.total_amount",
                system_share_gross: "$$new.system_share_gross",
                admin_share_gross: "$$new.admin_share_gross",
                share_breakdown: "$$new.share_breakdown",
                share_total_check: "$$new.share_total_check",
                // Quan trọng: Chúng ta không cập nhật trường _id ở đây
              },
            },
          ],
          whenNotMatched: "insert",
        },
      },
    ];
    // Chạy pipeline trừ bước $merge để lấy kết quả
    const result = await Transactions.aggregate(pipeline.slice(0, -1)); // bỏ bước $merge

    // Sau đó merge lại nếu cần
    await Transactions.aggregate(pipeline); // hoặc chỉ chạy bước merge riêng

    return result;
  } catch (error) {
    console.error("❌ Lỗi trong calculateDailyRevenueLogic:", error.message);
    console.error(error.stack);
    throw error; // Quan trọng: ném lại lỗi để Controller nhận được
  }
}
async function calculateMothlyRevenueLogic() {
  try {
    const pipeline = [
      {
        $match: {
          transaction_type: "payment",
          created_at: {
            $exists: true,
          },
        },
      },
      {
        $addFields: {
          created_date: {
            $dateToString: {
              format: "%Y-%m",
              date: {
                $toDate: "$created_at",
              },
              timezone: "Asia/Ho_Chi_Minh",
            },
          },
        },
      },
      {
        $group: {
          _id: "$created_date",
          total_amount: {
            $sum: "$amount",
          },
          transactions_list: {
            $push: "$$ROOT",
          },
        },
      },
      {
        $lookup: {
          from: "refundlogs",
          let: {
            monthStr: "$_id",
          },
          pipeline: [
            {
              $addFields: {
                processed_month: {
                  $dateToString: {
                    format: "%Y-%m",
                    date: "$processed_at",
                    timezone: "Asia/Ho_Chi_Minh",
                  },
                },
              },
            },
            {
              $match: {
                $expr: {
                  $eq: ["$processed_month", "$$monthStr"],
                },
              },
            },
            {
              $group: {
                _id: null,
                total_refunded: {
                  $sum: "$refunded_amount",
                },
              },
            },
          ],
          as: "total_refunded",
        },
      },
      {
        $addFields: {
          total_refunded: {
            $cond: [
              {
                $isArray: "$total_refunded",
              },
              {
                $arrayElemAt: ["$total_refunded.total_refunded", 0],
              },
              0,
            ],
          },
        },
      },
      {
        $addFields: {
          date: "$_id",
          system_share_gross: {
            $subtract: [
              {
                $multiply: ["$total_amount", 0.9],
              },
              {
                $ifNull: [
                  {
                    $sum: "$refund_logs.refunded_amount",
                  },
                  0,
                ],
              },
            ],
          },
          admin_share_gross: {
            $multiply: ["$total_amount", 0.1],
          },
          role_share_unit: {
            $divide: [
              {
                $multiply: ["$total_amount", 0.1],
              },
              5.1,
            ],
          },
          generated_at: "$$NOW",
          generated_by: {
            $const: "system",
          },
          report_period: {
            $const: "monthly",
          },
        },
      },
      {
        $addFields: {
          share_breakdown: [
            {
              role: "superadmin",
              gross: {
                $round: [
                  {
                    $multiply: ["$role_share_unit", 1.05],
                  },
                  0,
                ],
              },
            },
            {
              role: "supervisor",
              gross: {
                $round: [
                  {
                    $multiply: ["$role_share_unit", 1.05],
                  },
                  0,
                ],
              },
            },
            {
              role: "admin",
              gross: {
                $round: ["$role_share_unit", 0],
              },
            },
            {
              role: "inspector_1",
              gross: {
                $round: ["$role_share_unit", 0],
              },
            },
            {
              role: "inspector_2",
              gross: {
                $subtract: [
                  "$admin_share_gross",
                  {
                    $sum: [
                      {
                        $round: [
                          {
                            $multiply: ["$role_share_unit", 1.05],
                          },
                          0,
                        ],
                      },
                      {
                        $round: [
                          {
                            $multiply: ["$role_share_unit", 1.05],
                          },
                          0,
                        ],
                      },
                      {
                        $round: ["$role_share_unit", 0],
                      },
                      {
                        $round: ["$role_share_unit", 0],
                      },
                    ],
                  },
                ],
              },
            },
          ],
        },
      },
      {
        $addFields: {
          share_breakdown: {
            $map: {
              input: "$share_breakdown",
              as: "s",
              in: {
                $let: {
                  vars: {
                    v_gross: "$$s.gross",
                    v_taxable: {
                      $max: [
                        0,
                        {
                          $subtract: ["$$s.gross", 11000000],
                        },
                      ],
                    },
                  },
                  in: {
                    $let: {
                      vars: {
                        v_tax: {
                          $switch: {
                            branches: [
                              {
                                case: {
                                  $lte: ["$$v_taxable", 0],
                                },
                                then: 0,
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 5000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $multiply: ["$$v_taxable", 0.05],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 10000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.1],
                                        },
                                        250000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 18000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.15],
                                        },
                                        750000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 32000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.2],
                                        },
                                        1650000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 52000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.25],
                                        },
                                        3250000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                              {
                                case: {
                                  $lte: ["$$v_taxable", 80000000],
                                },
                                then: {
                                  $round: [
                                    {
                                      $subtract: [
                                        {
                                          $multiply: ["$$v_taxable", 0.3],
                                        },
                                        5850000,
                                      ],
                                    },
                                    0,
                                  ],
                                },
                              },
                            ],
                            default: {
                              $round: [
                                {
                                  $subtract: [
                                    {
                                      $multiply: ["$$v_taxable", 0.35],
                                    },
                                    9850000,
                                  ],
                                },
                                0,
                              ],
                            },
                          },
                        },
                      },
                      in: {
                        role: "$$s.role",
                        gross: "$$v_gross",
                        taxable_income: "$$v_taxable",
                        tax: "$$v_tax",
                        net_income: {
                          $subtract: ["$$v_gross", "$$v_tax"],
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      {
        $addFields: {
          share_total_check: {
            $sum: "$share_breakdown.gross",
          },
        },
      },
      {
        $lookup: {
          from: "web_product_cost",
          let: {
            monthStr: "$_id",
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$date", "$$monthStr"],
                },
              },
            },
          ],
          as: "web_product_cost",
        },
      },
      {
        $addFields: {
          total_web_product_cost: {
            $cond: [
              {
                $isArray: "$web_product_cost",
              },
              {
                $arrayElemAt: ["$web_product_cost.amount", 0],
              },
              0,
            ],
          },
        },
      },
      {
        $addFields: {
          web_product_cost: {
            $arrayElemAt: ["$web_product_cost", 0],
          },
        },
      },
      {
        $addFields: {
          gross_profit_system: {
            $subtract: [
              "$system_share_gross",
              {
                $ifNull: ["$web_product_cost.total_monthly_cost", 0],
              },
            ],
          },
        },
      },
      {
        $project: {
          _id: 1,
          date: 1,
          total_refunded: 1,
          total_amount: 1,
          system_share_gross: 1,
          admin_share_gross: 1,
          share_breakdown: 1,
          share_total_check: 1,
          transactions_list: 1,
          gross_profit_system: 1,
          web_product_cost: 1,
          generated_at: 1,
          generated_by: 1,
          report_period: 1,
        },
      },
      {
        $merge: {
          into: "collection_system_revenue",
          on: "_id",
          whenMatched: "merge",
          whenNotMatched: "insert",
        },
      },
    ];
    // Chạy pipeline trừ bước $merge để lấy kết quả
    const result = await Transactions.aggregate(pipeline.slice(0, -1)); // bỏ bước $merge

    // Sau đó merge lại nếu cần
    await Transactions.aggregate(pipeline); // hoặc chỉ chạy bước merge riêng

    return result;
  } catch (error) {
    console.error("❌ Lỗi trong calculateDailyRevenueLogic:", error.message);
    console.error(error.stack);
    throw error; // Quan trọng: ném lại lỗi để Controller nhận được
  }
}

// 👉 Controller dùng cho Express
exports.calculateDailyRevenue = async (req, res) => {
  try {
    const result = await calculateDailyRevenueLogic();
    return res.status(200).json({
      message: "Doanh thu hệ thống đã được tính và lưu thành công.",
      data: result,
    });
  } catch (err) {
    console.error("Lỗi khi tính doanh thu:", err);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

exports.calculateDailyRevenueLogic = calculateDailyRevenueLogic;
exports.calculateMothlyRevenueLogic = calculateMothlyRevenueLogic;
