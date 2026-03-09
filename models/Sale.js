const mongoose = require("mongoose");

const saleSchema = new mongoose.Schema({
    produce: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Produce",
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    amountPaid: {
        type: Number,
        required: true
    },
    buyerName: {
        type: String,
        required: true
    },
    salesAgent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model("Sale", saleSchema);