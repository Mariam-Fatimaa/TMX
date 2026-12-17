import type { BotConfig } from './engine';

// Replace or extend this file for each client. Keep all content public and approved.
export const tmxBot: BotConfig = {
  brand: 'TMX Assistant',
  theme: { primary: '#171717', primaryText: '#ffffff', accent: '#fde047', accentText: '#171717' },
  welcome: 'Hi! I can help you explore our services, pricing and project timelines. What are you looking to build?',
  suggestions: ['What services do you offer?', 'Website pricing', 'How long does a project take?', 'Start a project'],
  contact: { label: 'Start a project', href: '/contact' },
  fallback: 'I can help with TMX services, project pricing, timelines and our process. Could you rephrase your question? You can also contact our team.',
  clarify: 'Which service are you interested in:',
  replies: {
    details: 'Tell me a little about what you want to build so I can suggest a suitable service.',
    pricing: 'Pricing depends on the scope, features and requirements. Share your project details with our team for a tailored quote.',
    timeline: 'The timeline depends on the scope, complexity and feedback. Our team can estimate it after reviewing your requirements.',
    process: 'We start with discovery, define the scope, design the solution, develop it and prepare for launch.',
    contact: 'Tell us about your project through our contact form and our team can discuss the next steps.',
    services: 'TMX offers website design and development, mobile app design and development, UI/UX design, custom digital products and brand design.',
    portfolio: 'Explore the selected work on our website to see examples of our design and development work.',
    greeting: 'Hello! What are you looking to build? I can help with our services, pricing or timelines.',
    thanks: 'You are welcome! Feel free to ask anything else about TMX.',
  },
  topics: [
    { id: 'website', name: 'Website design and development', aliases: ['website', 'websites', 'web design', 'web development', 'website design', 'website development', 'landing page', 'ecommerce website', 'e commerce website', 'online store', 'web app'],
      details: 'We design and develop responsive websites, including landing pages, business websites, online stores and web applications.',
      pricing: 'Website pricing depends on the number of pages, design needs and features. Share your requirements for a tailored quote.',
      timeline: 'Website timelines depend on page count, integrations and content readiness. We can estimate the schedule after reviewing your brief.' },
    { id: 'mobile', name: 'Mobile app design and development', aliases: ['mobile app', 'mobile apps', 'app development', 'app design', 'ios app', 'android app', 'mobile application', 'mobile', 'app', 'apps'],
      details: 'We design and develop mobile app experiences, from concept and user flows to interface design and implementation.',
      pricing: 'Mobile app pricing depends on the features, screens, platforms and integrations required.' },
    { id: 'uiux', name: 'UI/UX design', aliases: ['ui ux', 'uiux', 'ux design', 'ui design', 'user experience', 'figma', 'prototype', 'wireframe', 'dashboard design', 'design system'],
      details: 'Our UI/UX services cover user flows, wireframes, interface design, interactive prototypes and design systems.',
      pricing: 'UI/UX pricing depends on the number of screens, research needs and project complexity.' },
    { id: 'product', name: 'Custom digital products', aliases: ['custom software', 'custom digital product', 'digital product', 'software development', 'dashboard', 'business platform', 'saas', 'portal'],
      details: 'We help design and develop custom digital products such as dashboards, business platforms and web-based tools.' },
    { id: 'brand', name: 'Brand design', aliases: ['logo', 'logos', 'brand identity', 'branding', 'business card', 'brand design'],
      details: 'We create brand design assets, including logos and business cards, aligned with your business identity.' },
  ],
};
