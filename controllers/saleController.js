const Sale = require("../models/Sale");
const CreditSale = require("../models/creditSale");
const Produce = require("../models/produce");

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// REGULAR SALE
exports.createSale = async (req, res) => {
    try {
        const { produceId, productName, productType, branch, quantity, amountPaid, buyerName } = req.body;

        let produce;
        if (produceId) {
            produce = await Produce.findById(produceId);
        } else if (productName) {
            const baseFilter = {
                name: { $regex: `^${escapeRegex(String(productName).trim())}$`, $options: "i" }
            };
            if (branch) {
                baseFilter.branch = { $regex: `^${escapeRegex(String(branch).trim())}$`, $options: "i" };
            }

            // Prefer exact type match when provided, then fall back to name+branch.
            if (productType) {
                produce = await Produce.findOne({
                    ...baseFilter,
                    type: { $regex: `^${escapeRegex(String(productType).trim())}$`, $options: "i" }
                });
            }

            if (!produce) {
                produce = await Produce.findOne(baseFilter);
            }
        }

        if (!produce && productName && branch) {
            const fallbackFilter = {
                name: { $regex: `^${escapeRegex(String(productName).trim())}$`, $options: "i" }
            };
            const sameProduceAnyBranch = await Produce.find(fallbackFilter).select("branch");
            if (sameProduceAnyBranch.length > 0) {
                const branches = [...new Set(sameProduceAnyBranch.map((p) => p.branch))].join(", ");
                return res.status(404).json({
                    message: `Produce found in ${branches}, not in ${branch}`
                });
            }
        }

        if (!produce) return res.status(404).json({ message: "Produce not found. Check product name and branch." });

        // Business Rule: Only available stock can be sold
        if (produce.tonnage < quantity) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        // Reduce stock
        produce.tonnage -= quantity;
        await produce.save();

        const sale = await Sale.create({
            produce: produce._id,
            quantity,
            amountPaid,
            buyerName,
            salesAgent: req.user.id
        });

        res.status(201).json(sale);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// CREDIT SALE
exports.createCreditSale = async (req, res) => {
    try {
        const {
            produceId,
            productName,
            produceName,
            productType,
            produceType,
            branch,
            quantity,
            buyerName,
            nin,
            location,
            contact,
            amountDue,
            dueDate,
            dispatchDate
        } = req.body;

        const normalizedProductName = productName || produceName;
        const normalizedProductType = productType || produceType;

        let produce;
        if (produceId) {
            produce = await Produce.findById(produceId);
        } else if (normalizedProductName) {
            const baseFilter = {
                name: { $regex: `^${escapeRegex(String(normalizedProductName).trim())}$`, $options: "i" }
            };
            if (branch) {
                baseFilter.branch = { $regex: `^${escapeRegex(String(branch).trim())}$`, $options: "i" };
            }

            if (normalizedProductType) {
                produce = await Produce.findOne({
                    ...baseFilter,
                    type: { $regex: `^${escapeRegex(String(normalizedProductType).trim())}$`, $options: "i" }
                });
            }

            if (!produce) {
                produce = await Produce.findOne(baseFilter);
            }
        }

        if (!produce && normalizedProductName && branch) {
            const sameProduceAnyBranch = await Produce.find({
                name: { $regex: `^${escapeRegex(String(normalizedProductName).trim())}$`, $options: "i" }
            }).select("branch");
            if (sameProduceAnyBranch.length > 0) {
                const branches = [...new Set(sameProduceAnyBranch.map((p) => p.branch))].join(", ");
                return res.status(404).json({
                    message: `Produce found in ${branches}, not in ${branch}`
                });
            }
        }

        if (!produce) return res.status(404).json({ message: "Produce not found. Check product name/type." });

        if (produce.tonnage < quantity) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        // Reduce stock
        produce.tonnage -= quantity;
        await produce.save();

        const creditSale = await CreditSale.create({
            produce: produce._id,
            quantity,
            buyerName,
            nin,
            location,
            contact,
            amountDue,
            salesAgent: req.user.id,
            dueDate,
            dispatchDate
        });

        res.status(201).json(creditSale);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
