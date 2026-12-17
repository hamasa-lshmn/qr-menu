/* Demo menu data. Everything here is fictional and exists only to show the app. */
window.DEMO_MENU = {
  version: 1,
  demo: true,
  pin: "1234",
  restaurant: {
    name: "مطعم أبو طارق",
    tagline: "مشويات على الفحم · كشري · فطائر",
    whatsapp: "201000000000",
    currency: "ج.م",
    hours: "كل يوم من ١٢ الظهر لـ ٢ بعد نص الليل",
    note: "منيو تجريبي — الأسماء والأسعار وهمية للعرض فقط"
  },
  categories: [
    {
      id: "grill",
      name: "مشويات",
      items: [
        { id: "g1", name: "كفتة مشوية", desc: "لحمة بلدي مفرومة على الفحم، ومعاها عيش بلدي وسلطة", price: 120, available: true },
        { id: "g2", name: "شيش طاووق", desc: "فراخ متبلة بالزبادي والليمون، ٥ أسياخ", price: 130, available: true },
        { id: "g3", name: "كباب بلدي", desc: "قطع لحمة مشوية على الفحم مع طحينة", price: 150, available: true },
        { id: "g4", name: "ريش ضاني", desc: "ريش مشوية على الفحم، بالطلب", price: 220, available: true },
        { id: "g5", name: "نص فرخة مشوية", desc: "فرخة بلدي متبلة ومشوية، ومعاها تومية", price: 110, available: true },
        { id: "g6", name: "حمام محشي", desc: "حمام محشي رز بالفشة، بيتعمل بالطلب", price: 180, available: false }
      ]
    },
    {
      id: "koshary",
      name: "كشري",
      items: [
        { id: "k1", name: "كشري صغير", desc: "رز وعدس ومكرونة بالصلصة والدقة", price: 25, available: true },
        { id: "k2", name: "كشري وسط", desc: "نفس الطبق بحجم أكبر، بصل مقرمش زيادة", price: 35, available: true },
        { id: "k3", name: "كشري كبير", desc: "للي جاي على معدته، مع سلطة وطحينة", price: 45, available: true },
        { id: "k4", name: "كشري باللحمة", desc: "كشري وسط مع قطع لحمة مشوية", price: 70, available: true },
        { id: "k5", name: "طبق مكرونة بالصلصة", desc: "مكرونة بالصلصة الحارة على الطريقة المصرية", price: 20, available: true }
      ]
    },
    {
      id: "pastry",
      name: "فطائر",
      items: [
        { id: "f1", name: "فطيرة لحمة مفرومة", desc: "عجينة طازة مع لحمة مفرومة وفلفل", price: 45, available: true },
        { id: "f2", name: "فطيرة سجق", desc: "سجق بلدي مع جبنة موتزاريلا", price: 40, available: true },
        { id: "f3", name: "فطيرة فراخ", desc: "فراخ مشوية مع صوص شيدر", price: 45, available: true },
        { id: "f4", name: "فطيرة جبنة", desc: "خليط جبن رومي وموتزاريلا", price: 35, available: true },
        { id: "f5", name: "فطيرة سبانخ", desc: "سبانخ بالبصل والليمون على الطريقة الشامية", price: 30, available: true },
        { id: "f6", name: "بيتزا مشكل", desc: "لحمة وسجق وفلفل وجبنة، حجم وسط", price: 65, available: true }
      ]
    },
    {
      id: "drinks",
      name: "مشروبات",
      items: [
        { id: "d1", name: "شاي", desc: "شاي مصري تقيل", price: 10, available: true },
        { id: "d2", name: "شاي بالنعناع", desc: "شاي بالنعناع الطازة", price: 12, available: true },
        { id: "d3", name: "قهوة تركي", desc: "قهوة تركي على الرملة", price: 20, available: true },
        { id: "d4", name: "عصير مانجا", desc: "مانجا طازة، كوباية كبيرة", price: 30, available: true },
        { id: "d5", name: "عصير برتقال", desc: "برتقال معصور في المحل", price: 25, available: true },
        { id: "d6", name: "مياه معدنية", desc: "٦٠٠ مل", price: 8, available: true },
        { id: "d7", name: "بيبسي", desc: "علبة ٣٣٠ مل", price: 15, available: true }
      ]
    }
  ]
};
