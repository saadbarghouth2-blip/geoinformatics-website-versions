import { useTranslation } from "react-i18next";

const organisations = ["Ministry of Transport", "NUCA", "ECC KSA", "Marafi Company", "Golden Beach", "Regional Universities", "Government Entities", "Private Sector"];

export default function ClientLogos() {
  const { t, i18n } = useTranslation();
  return <section dir={i18n.language === "ar" ? "rtl" : "ltr"} className="geo-organisations">
    <div className="geo-organisations__inner">
      <p><span>{t("clients.badge")}</span> {t("clients.title")}</p>
      <ul>{organisations.map((name) => <li key={name}>{t(`clients.names.${name}`)}</li>)}</ul>
    </div>
  </section>;
}
