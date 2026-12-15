const icon = (file: string) => `/icons/travel-icons/${encodeURIComponent(file)}`;

export const travelAssets = {
  airplane: icon("airplain.svg"),
  airplaneOnRunway: icon("White business jet on runway 1.svg"),
  medical: icon("bitcoin-credit-card.svg"),
  disruption: icon("clock-01.svg"),
  emergency: icon("alert-02.svg"),
  legal: icon("court.svg"),
  karafarin: icon("image 31.svg"),
  swissAssist: icon("SWISS_ASSIST_FIN2 1.svg"),
  plus: icon("plus.svg"),
  trash: icon("elements (7).svg"),
  checkout: {
    identity: icon("user-account.svg"),
    delivery: icon("nahve.svg"),
    payment: icon("credit-card.svg"),
    account: icon("User - Shield.svg"),
    email: icon("mail-02.svg"),
    online: icon("Frame 2147238901.svg"),
    discount: icon("discount-tag-01.svg"),
    paymentDetails: icon("credit-card-pos.svg"),
    back: icon("arrowright.svg"),
    expand: icon("chevdown.svg"),
    edit: icon("edit-01.svg"),
    notice: icon("elements (8).svg"),
  },
};
