import Razorpay from "razorpay";

const instance = new Razorpay({
  key_id: "rzp_test_Sx72kHxEx1xSPb",
  key_secret: "HXohWOf2X443eO6eOS51Msml",
});

async function run() {
  try {
    const order = await instance.orders.create({
      amount: 30000,
      currency: "INR",
      receipt: "BK-2HUNU3AfJ9YW",
    });
    console.log("Success:", order);
  } catch (err) {
    console.error("Error:", JSON.stringify(err, null, 2));
  }
}

run();
