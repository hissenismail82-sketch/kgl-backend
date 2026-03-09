const Produce = require("../models/produce");

// CREATE PROCUREMENT (Manager Only)
exports.createProduce = async (req, res) => {
    try {
        const {
            name,
            type,
            tonnage,
            cost,
            salePrice,
            dealerName,
            dealerContact,
            branch
        } = req.body;

        if (tonnage <= 0 || cost <= 0 || salePrice <= 0) {
            return res.status(400).json({ message: "Numeric fields must be positive" });
        }

        const produce = await Produce.create({
            name,
            type,
            tonnage,
            cost,
            salePrice,
            dealerName,
            dealerContact,
            branch
        });

        res.status(201).json(produce);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET ALL PRODUCE
exports.getAllProduce = async (req, res) => {
    try {
        const produce = await Produce.find();
        res.json(produce);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// UPDATE PRODUCE (Manager Only)
exports.updateProduce = async (req, res) => {
    try {
        const { id } = req.params;
        const allowedFields = [
            "name",
            "type",
            "tonnage",
            "cost",
            "salePrice",
            "dealerName",
            "dealerContact",
            "branch"
        ];

        const updates = {};
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "No valid fields provided for update" });
        }

        ["tonnage", "cost", "salePrice"].forEach((numericField) => {
            if (updates[numericField] !== undefined) {
                updates[numericField] = Number(updates[numericField]);
            }
        });

        if (
            (updates.tonnage !== undefined && updates.tonnage <= 0) ||
            (updates.cost !== undefined && updates.cost <= 0) ||
            (updates.salePrice !== undefined && updates.salePrice <= 0)
        ) {
            return res.status(400).json({ message: "Numeric fields must be positive" });
        }

        const updated = await Produce.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        });

        if (!updated) {
            return res.status(404).json({ message: "Produce record not found" });
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE PRODUCE (Manager Only)
exports.deleteProduce = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Produce.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({ message: "Produce record not found" });
        }

        res.json({ message: "Produce record deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
