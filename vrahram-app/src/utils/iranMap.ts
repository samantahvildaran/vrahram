export const iranProvinceKeys: Record<string, string> = {
  "آذربایجان شرقی": "eastAzerbaijan",
  "آذربایجان غربی": "westAzerbaijan",
  اردبیل: "ardabil",
  اصفهان: "isfahan",
  البرز: "alborz",
  ایلام: "ilam",
  بوشهر: "bushehr",
  تهران: "tehran",
  "چهارمحال و بختیاری": "chaharmahalandBakhtiari",
  "خراسان جنوبی": "southKhorasan",
  "خراسان رضوی": "razaviKhorasan",
  "خراسان شمالی": "northKhorasan",
  خوزستان: "khuzestan",
  زنجان: "zanjan",
  سمنان: "semnan",
  "سیستان و بلوچستان": "sistanAndBaluchestan",
  فارس: "fars",
  قزوین: "qazvin",
  قم: "qom",
  کردستان: "kurdistan",
  کرمان: "kerman",
  کرمانشاه: "kermanshah",
  "کهگیلویه و بویراحمد": "kohgiluyehAndBoyerAhmad",
  گلستان: "golestan",
  گیلان: "gilan",
  لرستان: "lorestan",
  مازندران: "mazandaran",
  مرکزی: "markazi",
  هرمزگان: "hormozgan",
  همدان: "hamadan",
  یزد: "yazd",
};

export const iranMapEmptyData = Object.values(iranProvinceKeys).reduce<
  Record<string, number>
>((data, key) => {
  data[key] = 0;
  return data;
}, {});

export const iranMapDataForAgencies = (agencies: Array<{ province: string }>) =>
  agencies.reduce<Record<string, number>>(
    (data, agency) => {
      const key = iranProvinceKeys[agency.province];

      if (key) {
        data[key] = (data[key] || 0) + 1;
      }

      return data;
    },
    { ...iranMapEmptyData },
  );
