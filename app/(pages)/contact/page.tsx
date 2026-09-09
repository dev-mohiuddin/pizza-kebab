import ContactContent from "@/components/contact/contact-content";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | Authentic Pizza & Sizzling Kebabs",
  description: "Get in touch with us for table reservations, takeaway orders, pizza & kebab catering, or general questions.",
};

function Contact() {
  return <ContactContent />;
}

export default Contact;
