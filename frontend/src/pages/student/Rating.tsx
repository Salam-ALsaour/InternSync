/** What former trainees thought of a company (CR-18): the anonymous averages of their evaluations of it, shown to
 *  students once enough of them answered. Their comments stay with the training coordinator. */
import { useTranslation } from "react-i18next";
import type { S } from "../../api/client";
import { Icon } from "../../components/icons";

type Rating = S<"CompanyRating">;
const CRITERIA = ["learning_opportunities", "supervision_quality", "work_environment", "relevance_to_major"] as const;

const one = (x: string | null | undefined) => (x === null || x === undefined ? "—" : Number(x).toFixed(1));

/** One line on an opportunity: the overall score, how many trainees rated, and how many would recommend. */
export function RatingLine({ r }: { r?: Rating | null }) {
  const { t } = useTranslation();
  if (!r) return null;
  if (!r.shown) {
    return (
      <span className="inline-flex basis-full items-center gap-1 text-ink-muted" title={t("rating.not_enough", { n: r.min_answers })}>
        <Icon name="star" className="h-4 w-4" />{t("rating.none")}
      </span>
    );
  }
  return (
    <span className="inline-flex basis-full flex-wrap items-center gap-x-1.5 text-ink-muted">
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <Icon name="star" className="h-4 w-4 fill-current text-[#C28A12]" />
        <b className="text-ink" dir="ltr">{one(r.overall)}/5</b>
      </span>
      <span className="whitespace-nowrap">· {t("rating.count", { n: r.answers })}</span>
      {r.recommend_rate !== null && r.recommend_rate !== undefined
        && <span className="whitespace-nowrap">· {t("rating.recommend", { n: Math.round(r.recommend_rate) })}</span>}
    </span>
  );
}

/** The four averages, for the details of an opportunity. */
export function RatingDetails({ r }: { r?: Rating | null }) {
  const { t } = useTranslation();
  if (!r) return null;
  return (
    <div className="mt-4 border-t border-line pt-4">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-muted">
        <Icon name="star" className="h-4 w-4" />{t("rating.title")}
      </p>
      {!r.shown ? <p className="text-sm text-ink-muted">{t("rating.not_enough", { n: r.min_answers })}</p> : (
        <>
          <ul className="flex flex-col gap-2 text-sm">
            {CRITERIA.map((c) => {
              const value = r[c];
              const width = value === null || value === undefined ? 0 : (Number(value) / 5) * 100;
              return (
                <li key={c}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-ink">{t(`feedback.${c}`)}</span>
                    <b dir="ltr" className="text-ink">{one(value)}</b>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-line" aria-hidden="true">
                    <div className="h-1.5 rounded-full bg-accent" style={{ width: `${width}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          {r.recommend_rate !== null && r.recommend_rate !== undefined && (
            <p className="mt-3 text-sm text-ink">{t("rating.recommend_long", { n: Math.round(r.recommend_rate), total: r.answers })}</p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">{t("rating.note")}</p>
        </>
      )}
    </div>
  );
}
