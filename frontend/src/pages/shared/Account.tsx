/** The user's own page (CR-18), opened from the photo and name in the top bar: the photo, the name, the role, and the
 *  organization. A student's own page is the profile and CV, so a student goes there. */
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Navigate } from "react-router-dom";
import { Icon } from "../../components/icons";
import { Avatar, OrgName, PictureInput } from "../../components/media";
import { Button, Card, DefList, PageHeader, StatusChip } from "../../components/ui";
import { useAuth, useMe } from "../../lib/auth";
import { nameOf } from "../../lib/format";

export default function Account() {
  const { t, i18n } = useTranslation();
  const me = useMe();
  const { refresh, logout } = useAuth();
  const queryClient = useQueryClient();
  if (me.role === "student") return <Navigate to="/student/profile" replace />;
  const name = nameOf(me, i18n.language);
  const org = me.organization;
  const en = i18n.language === "en";
  const college = en ? org.college_en : org.college_ar;
  const university = en ? org.university_en : org.university_ar;
  const role = me.is_company_admin ? t("team.company_admin") : t(`role.${me.role}`);
  return (
    <>
      <PageHeader icon="user" title={t("account.title")} subtitle={<span dir="ltr">{me.email}</span>} />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card title={t("picture.my_photo")} className="lg:col-span-2">
          <PictureInput label={t("picture.photo")} hint={t("picture.my_photo_hint")} path="/api/v1/me/photo"
            current={me.photo_url} render={<Avatar name={name} src={me.photo_url} size="xl" />}
            onSaved={() => {
              void refresh();
              void queryClient.invalidateQueries({ queryKey: ["profile"] });
            }} />
        </Card>
        <Card title={t("account.details")} className="lg:col-span-3">
          <DefList items={[
            [t("field.name_ar"), me.name_ar],
            [t("field.name_en"), <span dir="ltr">{me.name_en}</span>],
            [t("field.email"), <span dir="ltr">{me.email}</span>],
            [t("account.role"), role],
            [t("account.organization"), org.company
              ? <OrgName name={org.company} src={org.logo_url} />
              : college || university
                ? <OrgName name={college ?? university ?? ""} src={org.logo_url} icon="landmark"
                  detail={college ? university : undefined} />
                : t("portal.platform_admin")],
            [t("account.verification"), <StatusChip status={me.verification_status} />],
          ]} />
        </Card>
      </div>
      <div className="mt-6">
        <Button tone="secondary" onClick={() => void logout()}>
          <Icon name="logout" className="h-4 w-4 rtl:rotate-180" />{t("common.logout")}
        </Button>
      </div>
    </>
  );
}
