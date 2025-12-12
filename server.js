const express = require("express");
const bodyParser = require("body-parser");
const CryptoJS = require("crypto-js");
const path = require("path");

const app = express();
app.use(bodyParser.json());
app.use(express.static(__dirname));

const SECRET_KEY = "secret-payment-key";

// --- Luhn ---
function luhnCheck(card) {
    let sum = 0;
    let shouldDouble = false;

    for (let i = card.length - 1; i >= 0; i--) {
        let digit = parseInt(card[i], 10);

        if (shouldDouble) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }

        sum += digit;
        shouldDouble = !shouldDouble;
    }

    return sum % 10 === 0;
}

// --- Mask ---
function maskCard(card) {
    return "**** **** **** " + card.slice(-4);
}

// Главная страница
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Платёжный шлюз
app.post("/pay", (req, res) => {
    try {
        const { encryptedData } = req.body;

        const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
        const decryptedData = bytes.toString(CryptoJS.enc.Utf8);

        const [card, name, cvv] = decryptedData.split("|");

        if (!luhnCheck(card)) {
            return res.status(400).json({
                status: "error",
                message: "Невірний номер картки"
            });
        }

        console.log("Платіж прийнято:");
        console.log("Карта:", maskCard(card));
        console.log("Власник:", name);

        res.json({
            status: "success",
            message: "Платіж успішний (емуляція)"
        });
    } catch (e) {
        res.status(500).json({
            status: "error",
            message: "Помилка обробки платежу"
        });
    }
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
