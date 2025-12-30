const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = "./orders.json";

app.use(cors());
app.use(express.json());

/* Root Test */
app.get("/", (req, res) => {
    res.send("AURA Backend is running");
});

/* Place Order */
app.post("/api/order", (req, res) => {
    const order = req.body;

    if (!order || !order.items || order.items.length === 0) {
        return res.status(400).json({ error: "Invalid order" });
    }

    let orders = [];
    if (fs.existsSync(DATA_FILE)) {
        orders = JSON.parse(fs.readFileSync(DATA_FILE));
    }

    order.id = Date.now();
    order.createdAt = new Date().toISOString();
    orders.push(order);

    fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2));
    res.json({ success: true, orderId: order.id });
});

/* Get All Orders (Admin) */
app.get("/api/orders", (req, res) => {
    if (!fs.existsSync(DATA_FILE)) return res.json([]);
    const orders = JSON.parse(fs.readFileSync(DATA_FILE));
    res.json(orders);
});

app.listen(PORT, () => {
    console.log(`AURA backend running at http://localhost:${PORT}`);
});
