import Mailgen from "mailgen";
import nodemailer from "nodemailer";

//sending the email
const sendEmail = async (options) => {
    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            name: "Task Manager",
            link:"https://taskmanagelink.com"
        }
    })

    const emailTextual = mailGenerator.generatePlaintext(options.mailgenContent);

    const emailHtml = mailGenerator.generate(options.mailgenContent);

const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_SNTP_HOST,
    port: process.env.MAILTRAP_SNTP_PORT,
    auth: {
        user: process.env.MAILTRAP_SNTP_USER,
        pass: process.env.MAILTRAP_SNTP_PASS,
    }
});

    const mail = {
        from: "mail.taskmanager@example.com",
        to: options.email,
        subject: options.subject,
        text: emailTextual,
        html: emailHtml
    };

    try{
        await transporter.sendMail(mail);
    } catch(error){
        console.error("email service failed silently.Make sure that you have provided you MAILTRAP crendentials in the .env file");
        console.error("Error: ",error);
    }
};

//here these functions will create the contnent of the email to be send
const emailVerficationMailgenContent  = (username,verificationUrl) => {
    return {
        body: {
            name: username,
            intro: "Welcomet to our app! we are excited to have you on board",
            action: {
                intruction: "To verify your email please click on the following button",
                button: {
                    color: "#22BC66",
                    text: "Verify your email",
                    link: verificationUrl,
                },
            },
            outro: "Need help, or have question? Just reply to this email, we'd love to help",
        },
    };
};

const forgotPasswordMailgenContent  = (username,passwordResetUrl) => {
    return {
        body: {
            name: username,
            intro: "We go a request to reset the password of  your account",
            action: {
                intruction: "To reset your password please click on the following button",
                button: {
                    color: "#22BC66",
                    text: "Reset password",
                    link: passwordResetUrl,
                },
            },
            outro: "Need help, or have question? Just reply to this email, we'd love to help",
        },
    };
};

export{
    emailVerficationMailgenContent,
    forgotPasswordMailgenContent,
    sendEmail
};

/*

1.
EmailVerificationMailgenContent and forgotPasswordMailgenContent, act as content templates.
Their only job is to create a structured javaScript object that describes what the email should say.

2.
the object is passed to the sendEmail function which uses mailgen generate to create the mail to be send

3.
mailGenerator is a powerful template engine that takes a simple JavaScript object (your "content recipe")
and converts it into both a beautiful, responsive HTML email and a plain text version.

const mailGenerator = new Mailgen({}) this line creates and configures your email designer

*/