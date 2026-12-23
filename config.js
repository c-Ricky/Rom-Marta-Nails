// Datele salonului. Se modifică doar în acest fișier.
const SALON = {
  phone: "0755 104 843",
  email: "salon@example.com",
  address: "Strada Pădureni nr. 23, Zalău",
  facebook: "https://www.facebook.com/p/Rom-Marta-Nails-61551242445713/",
  bookingUrl: "", // adresa aplicației web Google Apps Script (vezi README)
  // Prețurile și serviciile de mai jos sunt provizorii.
  services: [
    { category: "Manichiură", name: "Manichiură simplă", details: "Pilire, cuticule și lac", price: "00 lei", hours: 1, photo: "images/serviciu-1.jpg" },
    { category: "Manichiură", name: "Ojă semipermanentă", details: "Culoare la alegere", price: "00 lei", hours: 1, photo: "images/serviciu-2.jpg" },
    { category: "Gel", name: "Construcție cu gel", details: "Alungire și formă", price: "00 lei", hours: 2, photo: "images/serviciu-3.jpg" },
    { category: "Gel", name: "Întreținere gel", details: "Umplere și refacerea formei", price: "00 lei", hours: 2, photo: "images/serviciu-4.jpg" },
    { category: "Pedichiură", name: "Pedichiură simplă", details: "Îngrijirea unghiilor și lac", price: "00 lei", hours: 1, photo: "images/serviciu-5.jpg" },
    { category: "Pedichiură", name: "Pedichiură semipermanentă", details: "Cu ojă semipermanentă", price: "00 lei", hours: 1, photo: "images/serviciu-6.jpg" }
  ],
  photos: [
    { before: "images/before-1.jpg", after: "images/after-1.jpg" },
    { before: "images/before-2.jpg", after: "images/after-2.jpg" }
  ]
};
