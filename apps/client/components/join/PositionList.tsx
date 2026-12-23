import type { ReactNode } from "react";
import type { Audition, Position } from "@/types/api";

export type PositionListProps = {
  positions: Position[] | null | undefined;
};

const ROWS = "flex flex-col divide-y divide-border";
const SUMMARY =
  "cursor-pointer py-3 marker:text-accent focus-visible:outline-2 focus-visible:outline-accent";
const BADGE =
  "rounded-button border border-accent bg-accent px-3.5 py-0.5 font-bold text-background";

function nonEmpty(value: string | null | undefined): string | null {
  return value && value.trim() !== "" ? value : null;
}

function hasAuditionContent(
  audition: Audition | null | undefined,
): audition is Audition {
  if (!audition) {
    return false;
  }
  const hasBrief = nonEmpty(audition.clip_brief) !== null;
  const hasMaxMinutes = typeof audition.clip_max_minutes === "number";
  const hasFileName = nonEmpty(audition.clip_file_name) !== null;
  const hasUpload = nonEmpty(audition.clip_upload) !== null;
  const hasPieces =
    Array.isArray(audition.pieces) && audition.pieces.length > 0;
  const hasOnsite = audition.onsite === true;

  return (
    hasBrief ||
    hasMaxMinutes ||
    hasFileName ||
    hasUpload ||
    hasPieces ||
    hasOnsite
  );
}

/**
 * Positions under their trimmed ฝ่าย or แผนก, in order of first appearance.
 * A position without one is its own key, so it stays ungrouped in its place.
 */
function groupBy(positions: Position[], field: "dept_name" | "unit_name") {
  const groups = new Map<string | Position, Position[]>();
  for (const position of positions) {
    const key = nonEmpty(position[field])?.trim() ?? position;
    groups.set(key, [...(groups.get(key) ?? []), position]);
  }
  return [...groups];
}

/**
 * Open positions of a recruitment RoundCard (docs/DATABASE.md "`positions[]`" and
 * "`positions[].audition`", task 2.2).
 *
 * Folded three deep with native `<details>`: `dept_name`, then `unit_name`, then
 * the position. Groups and positions keep the order the API sends them. A round
 * with a single ฝ่าย starts with it open.
 *
 * A position's folded row shows `title` and the flags; opened, it shows:
 * - `description` and `requirements`;
 * - `portfolio_required` and `onsite_required` as gold badges when true;
 * - `audition` details when present (clip brief, max minutes, file name, upload method,
 *   `pieces` in API order, and onsite audition round).
 *
 * Renders nothing when `positions` is empty or null.
 */
export default function PositionList({ positions }: PositionListProps) {
  if (!positions || positions.length === 0) {
    return null;
  }

  const departments = groupBy(positions, "dept_name");

  function renderPosition(position: Position, index: number) {
    // A position with no ฝ่าย has no แผนก group to name it, so its row does.
    const unitName = nonEmpty(position.dept_name)
      ? null
      : nonEmpty(position.unit_name);
    const description = nonEmpty(position.description);
    const requirements = Array.isArray(position.requirements)
      ? position.requirements
      : [];
    const portfolioRequired = position.portfolio_required === true;
    const onsiteRequired = position.onsite_required === true;
    const showAudition = hasAuditionContent(position.audition);

    const audition = position.audition;
    const clipBrief = nonEmpty(audition?.clip_brief);
    const clipMaxMinutes =
      typeof audition?.clip_max_minutes === "number"
        ? audition.clip_max_minutes
        : null;
    const clipFileName = nonEmpty(audition?.clip_file_name);
    const clipUpload = nonEmpty(audition?.clip_upload);
    const pieces = Array.isArray(audition?.pieces) ? audition.pieces : [];
    const auditionOnsite = audition?.onsite === true;

    return (
      <li key={index}>
        <details>
          <summary className={SUMMARY}>
            {unitName ? (
              <span className="mr-2 font-body text-body text-muted">
                {unitName}
              </span>
            ) : null}
            <h3 className="inline font-heading text-body-lg text-foreground">
              {position.title}
            </h3>

            {/* Flags: portfolio_required and onsite_required */}
            {portfolioRequired || onsiteRequired ? (
              <span className="mt-2 flex flex-wrap gap-2 font-body text-body">
                {portfolioRequired ? (
                  <span data-field="portfolio_required" className={BADGE}>
                    {"ต้องส่ง Portfolio"}
                  </span>
                ) : null}
                {/* onsite_required (must be able to work onsite in Bangkok) */}
                {onsiteRequired ? (
                  <span data-field="onsite_required" className={BADGE}>
                    {"สามารถมาทำงานที่กรุงเทพได้"}
                  </span>
                ) : null}
              </span>
            ) : null}
          </summary>

          <div className="flex flex-col gap-4 pb-4 pl-4">
            {/* description */}
            {description ? (
              <p className="font-body text-body text-foreground">
                {description}
              </p>
            ) : null}

            {/* requirements[] */}
            {requirements.length > 0 ? (
              <ul className="list-disc space-y-1.5 pl-5 font-body text-body text-foreground marker:text-accent">
                {requirements.map((req, reqIndex) => (
                  <li key={`${reqIndex}-${req}`}>{req}</li>
                ))}
              </ul>
            ) : null}

            {/* audition section (rendered only when audition has displayable content) */}
            {showAudition ? (
              <div className="flex flex-col gap-3 rounded-card bg-background/40 p-5">
                {/* Audition section heading */}
                <h4 className="font-heading text-body-lg font-medium text-accent">
                  {"คลิปประกอบการสมัคร"}
                </h4>

                <dl className="grid grid-cols-1 gap-4 font-body text-body sm:grid-cols-3">
                  {/* audition.clip_brief */}
                  {clipBrief ? (
                    <div className="flex flex-col gap-0.5 sm:col-span-3">
                      <dt className="text-muted">{"รายละเอียด"}</dt>
                      <dd className="text-foreground">{clipBrief}</dd>
                    </div>
                  ) : null}

                  {/* audition.clip_max_minutes */}
                  {clipMaxMinutes !== null ? (
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-muted">
                        {"ความยาวคลิปสูงสุด (นาที)"}
                      </dt>
                      <dd className="text-foreground">{clipMaxMinutes}</dd>
                    </div>
                  ) : null}

                  {/* audition.clip_file_name */}
                  {clipFileName ? (
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-muted">
                        {"รูปแบบการตั้งชื่อไฟล์"}
                      </dt>
                      <dd className="text-foreground">{clipFileName}</dd>
                    </div>
                  ) : null}

                  {/* audition.clip_upload */}
                  {clipUpload ? (
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-muted">{"ลิงก์อัพโหลดคลิป"}</dt>
                      <dd className="text-foreground">{clipUpload}</dd>
                    </div>
                  ) : null}

                  {/* audition.pieces[] */}
                  {pieces.length > 0 ? (
                    <div className="flex flex-col gap-1">
                      <dt className="text-muted">{"<...>"}</dt>
                      <dd className="text-foreground">
                        <ul className="list-disc space-y-1 pl-5 marker:text-accent">
                          {pieces.map((piece, pieceIndex) => (
                            <li key={`${pieceIndex}-${piece}`}>{piece}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  ) : null}

                  {/* audition.onsite (onsite audition after the clip round) */}
                  {auditionOnsite ? (
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-muted">
                        {"สถานที่ออดิชั่น Onsite หากผ่านการคัดเลือก"}
                      </dt>
                      <dd
                        data-field="audition_onsite"
                        className="text-foreground"
                      >
                        {"Casa Sardine"}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            ) : null}
          </div>
        </details>
      </li>
    );
  }

  function renderGroup(name: string, count: number, open: boolean, rows: ReactNode) {
    return (
      <li key={name}>
        <details open={open}>
          <summary className={SUMMARY}>
            <span className="font-heading text-body-lg font-semibold text-foreground">
              {name}
            </span>{" "}
            <span className="font-body text-body text-muted">({count})</span>
          </summary>
          <ul className={`${ROWS} pl-4`}>{rows}</ul>
        </details>
      </li>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      {/* TODO(positions wording): the docs do not specify the exact labels for position flags or audition fields; using "<...>" until confirmed. */}
      <h3 className="font-heading text-h3 text-foreground">
        ตำแหน่งที่เปิดรับ
      </h3>
      <ul className={ROWS}>
        {departments.map(([dept, inDept], deptIndex) =>
          typeof dept !== "string"
            ? renderPosition(dept, deptIndex)
            : renderGroup(
                dept,
                inDept.length,
                departments.length === 1,
                groupBy(inDept, "unit_name").map(([unit, inUnit], unitIndex) =>
                  typeof unit !== "string"
                    ? renderPosition(unit, unitIndex)
                    : renderGroup(unit, inUnit.length, false, inUnit.map(renderPosition)),
                ),
              ),
        )}
      </ul>
    </section>
  );
}
