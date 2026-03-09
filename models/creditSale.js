const mongoose = require("mongoose");

const creditSaleSchema = new mongoose.Schema({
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
    buyerName: {
        type: String,
        required: true
    },
    nin: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    contact: {
        type: String,
        required: true
    },
    amountDue: {
        type: Number,
        required: true
    },
    salesAgent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    dueDate: {
        type: Date,
        required: true
    },
    dispatchDate: {
        type: Date,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model("CreditSale", creditSaleSchema);