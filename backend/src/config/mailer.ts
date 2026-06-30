import nodemailer from 'nodemailer';

export const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'ahlamsayed013@gmail.com', // تأكدي أنه سطر واحد بدون مسافات أو انكسار
        pass: 'mmagwrhpxfgsihbm'
         // الكود الخاص بك (تأكدي أنه بدون مسافات أيضاً)
    }
});