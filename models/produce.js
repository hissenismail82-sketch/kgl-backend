const mongoose = require("mongoose");

const produceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        minlength: 3
    },
    type: {
        type: String,
        required: true
    },
    tonnage: {
        type: Number,
        required: true,
        min: 0
    },
    cost: {
        type: Number,
        required: true,
        min: 0
    },
    salePrice: {
        type: Number,
        required: true,
        min: 0
    },
    dealerName: {
        type: String,
        required: true
    },
    dealerContact: {
        type: String,
        required: true
    },
    branch: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model("Produce", produceSchema);