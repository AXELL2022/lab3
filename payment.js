const SECRET_KEY = "secret-payment-key";

// Функція для шифрування даних
function encrypt(data) {
    return CryptoJS.AES.encrypt(data, SECRET_KEY).toString();
}

// Обробка форми
document.getElementById("payment-form").addEventListener("submit", function (e) {
    e.preventDefault(); // не даємо формі оновити сторінку

    const card = document.getElementById("card").value;
    const name = document.getElementById("name").value;
    const cvv = document.getElementById("cvv").value;

    // Об'єднуємо дані в один рядок
    const paymentData = `${card}|${name}|${cvv}`;

    // Шифруємо дані
    const encryptedData = encrypt(paymentData);

    // Відправляємо дані на сервер
    fetch("http://localhost:3000/pay", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ encryptedData }),
    })
        .then((response) => response.json())
        .then((data) => {
            document.getElementById("result").innerText = data.message;
        })
        .catch((error) => {
            document.getElementById("result").innerText = "Помилка при обробці платежу";
        });
});
