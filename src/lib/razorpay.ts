import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

export const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

interface RazorpayOptions {
    amount: number;
    currency: string;
    name: string;
    description: string;
    userId: string;
    userEmail: string;
    tierName: string;
    onSuccess: () => void;
}

export const openRazorpay = async (options: RazorpayOptions) => {
    const res = await loadRazorpayScript();

    if (!res) {
        console.error('Razorpay SDK failed to load.');
        return;
    }

    const KEY_ID = 'rzp_test_PLACEHOLDER'; // REPLACE WITH YOUR RAZORPAY KEY ID

    if (KEY_ID === 'rzp_test_PLACEHOLDER') {
        console.error('RAZORPAY CONFIGURATION ERROR: Key ID missing');
        return;
    }

    const rzpOptions = {
        key: KEY_ID,
        amount: options.amount,
        currency: options.currency,
        name: 'PERFECT FX EGO BULL ACADEMY',
        description: options.description,
        image: '/logo.svg',
        handler: async function (response: any) {
            console.log('Payment Successful:', response.razorpay_payment_id);

            try {
                const userDocRef = doc(db, 'users', options.userId);
                await updateDoc(userDocRef, {
                    role: 'premium',
                    tier: options.tierName,
                    lastPaymentId: response.razorpay_payment_id,
                    paymentStatus: 'paid',
                    updatedAt: new Date()
                });

                options.onSuccess();
            } catch (error) {
                console.error('Error updating user role:', error, response.razorpay_payment_id);
            }
        },
        prefill: {
            email: options.userEmail,
        },
        theme: {
            color: '#00E5FF',
        },
        modal: {
            ondismiss: function () {
                console.log('Checkout modal closed');
            }
        }
    };

    try {
        const paymentObject = new (window as any).Razorpay(rzpOptions);

        paymentObject.on('payment.failed', function (response: any) {
            console.error('Payment Failed:', response.error);
        });

        paymentObject.open();
    } catch (error: any) {
        console.error('Razorpay Initialization Error:', error);
    }
};
