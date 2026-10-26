export const contactInfo = {
  phoneDisplay: "+91 97734 26970",
  phoneTel: "+919773426970",
  whatsappNumber: "919773426970",
  whatsappMessage: "Hi Nimbark Realty, I want property details",
  email: "nimbarkrealty@gmail.com",
  instagram: "https://www.instagram.com/nimbarkrealty/",
  facebook: "https://www.facebook.com/p/Nimbark-Realty-61590692937225/",
}

export const whatsappLink = `https://wa.me/${contactInfo.whatsappNumber}?text=${encodeURIComponent(
  contactInfo.whatsappMessage,
)}`

export const telLink = `tel:${contactInfo.phoneTel}`
export const mailtoLink = `mailto:${contactInfo.email}`
export const instagramLink = contactInfo.instagram
export const facebookLink = contactInfo.facebook