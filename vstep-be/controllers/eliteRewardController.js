const EliteReward = require("../models/EliteReward");
// const UserPartner = require("../models/UserPartner");
const ElitePartner = require("../models/ElitePartner"); // model elite partners
const Card = require("../models/Card"); // model collection_cards

// Lấy danh sách tất cả phần thưởng
exports.getAllRewards = async (req, res) => {
  try {
    const rewards = await EliteReward.find();
    res.json(rewards);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// Tính và tạo phần thưởng mới dựa trên partner cải thiện rank
exports.calculateAndCreateRewards = async (req, res) => {
  try {
    // 1. Lấy partner active có rank_improvement > 0
    const activePartners = await UserPartner.find({
      status: "active",
      is_partner: true,
      rank_improvement: { $gt: 0 },
    });

    const rewards = [];

    for (const partner of activePartners) {
      // 2. Lấy Elite Partner matched với partner
      const elite = await ElitePartner.findOne({
        user_id: partner.matched_with,
      });
      if (!elite) continue;

      // 3. Xác định reward_percentage theo rank_improvement
      let reward_percentage = 0;
      if (partner.rank_improvement >= 15) reward_percentage = 0.3;
      else if (partner.rank_improvement >= 10) reward_percentage = 0.2;
      else if (partner.rank_improvement >= 5) reward_percentage = 0.1;

      // 4. Tính reward_amount: base 50k + base * reward_percentage
      const baseAmount = 50000;
      const reward_amount = Math.floor(
        baseAmount + baseAmount * reward_percentage
      );

      // 5. Tạo id phần thưởng (ví dụ "REWARD_001" + timestamp)
      const rewardId = `REWARD_${Date.now()}`;

      // 6. Tạo description
      const description = `Thưởng vì giúp partner thăng hạng ${partner.rank_improvement} bậc trong leaderboard.`;

      // 7. Tạo và lưu phần thưởng
      const reward = new EliteReward({
        _id: rewardId,
        elite_id: elite._id,
        partner_id: partner._id,
        reward_amount,
        reward_percentage,
        rank_improvement: partner.rank_improvement,
        reward_date: new Date(),
        description,
      });
      await reward.save();
      rewards.push(reward);
    }

    res.json({ message: "Rewards calculated and saved", rewards });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// Cộng tiền thưởng vào balance của thẻ Elite Partner
exports.processRewardsToCards = async (req, res) => {
  try {
    // Lấy tất cả phần thưởng chưa xử lý (giả sử is_processed = false hoặc không có)
    const rewards = await EliteReward.find({ is_processed: { $ne: true } });

    for (const reward of rewards) {
      // Lấy thẻ của Elite Partner
      const card = await Card.findOne({ user_id: reward.elite_id });
      if (!card) continue;

      // Cộng tiền thưởng vào balance
      card.balance = (card.balance || 0) + reward.reward_amount;
      await card.save();

      // Đánh dấu phần thưởng đã xử lý
      reward.is_processed = true;
      await reward.save();
    }

    res.json({ message: "Rewards processed and balances updated" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
