import type { IconName } from "./icons";

export const services: { id: string; icon: IconName; label: string; title: string; description: string; details: string[] }[] = [
  { id: "prescriptions", icon: "pill", label: "PHARMACY CARE", title: "Prescription support", description: "Make sense of your prescription with support from our pharmacy team.", details: ["Help with prescription dispensing", "Guidance on the medicines prescribed to you", "Support with questions about your next refill"] },
  { id: "delivery", icon: "truck", label: "CARE AT YOUR DOOR", title: "Medicine delivery", description: "Bring pharmacy care closer to home with doorstep medicine delivery.", details: ["Ask about delivery availability in your area", "Confirm medicine availability with the team", "Discuss delivery arrangements before ordering"] },
  { id: "consultation", icon: "chat", label: "A CONVERSATION THAT HELPS", title: "Clinical consultation", description: "Find support for your health questions and guidance on the next step.", details: ["Ask about consultation availability", "Prepare your questions and prescription details", "Speak with the right member of the care team"] },
  { id: "everyday-care", icon: "heart", label: "FOR YOUR EVERYDAY", title: "Ongoing pharmacy care", description: "Practical support for the small questions that come with looking after your health.", details: ["Talk through your pharmacy needs", "Ask about repeat prescription support", "Get help understanding the services available"] },
];

export const faqs = [
  { question: "How do I arrange medicine delivery?", answer: "Start by checking delivery availability with the pharmacy team. Medicine availability, your prescription requirements, delivery area, timing, and any charges need to be confirmed before an order can be placed. Online ordering is not available on this website yet." },
  { question: "Do I need a prescription?", answer: "A valid prescription is required for prescription-only medicines. The pharmacy team will confirm the requirements for the medicine you need before dispensing. Keep your current prescription available when discussing your request." },
  { question: "Can I book a consultation online?", answer: "This website introduces our services; online appointment booking is not available yet. Consultation availability and arrangements need to be confirmed directly with the team." },
  { question: "Where can employees sign in?", answer: "Use Employee sign in in the navigation or footer to access the existing staff portal. Your employee credentials are required to enter your workspace." },
];
