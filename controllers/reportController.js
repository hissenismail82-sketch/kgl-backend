const Sale = require("../models/Sale");
const CreditSale = require("../models/creditSale");
const Produce = require("../models/produce");

// ADVANCED SALES REPORT (Director Only)
exports.getAdvancedReport = async (req, res) => {
    try {
        const { branch, startDate, endDate } = req.query;

        let saleFilter = {};
        let creditFilter = {};

        // Date filtering
        if (startDate && endDate) {
            saleFilter.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };

            creditFilter.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        // Populate produce to filter by branch
        const sales = await Sale.find(saleFilter)
            .populate("produce")
            .populate("salesAgent");

        const creditSales = await CreditSale.find(creditFilter)
            .populate("produce")
            .populate("salesAgent");

        // Branch filtering
        const filteredSales = branch
            ? sales.filter(s => s.produce.branch === branch)
            : sales;

        const filteredCreditSales = branch
            ? creditSales.filter(cs => cs.produce.branch === branch)
            : creditSales;

        // Totals
        const totalRegularSales = filteredSales.reduce(
            (sum, sale) => sum + sale.amountPaid,
            0
        );

        const totalCreditSales = filteredCreditSales.reduce(
            (sum, sale) => sum + sale.amountDue,
            0
        );

        const grandTotal = totalRegularSales + totalCreditSales;

        // Out-of-stock alert
        const outOfStock = await Produce.find({ tonnage: { $lte: 0 } });

        res.json({
            totalRegularSales,
            totalCreditSales,
            grandTotal,
            totalTransactions:
                filteredSales.length + filteredCreditSales.length,
            outOfStock
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};