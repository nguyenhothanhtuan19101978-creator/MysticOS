import {
  useMemo,
  useState,
} from "react";

import type {
  CommandEvidenceItem,
} from "../surfaces/CommandEvidenceMapper";


interface Props {

  evidence:
    CommandEvidenceItem[];

  onClose:
    () => void;

}


export function EvidenceDashboard({

  evidence,
  onClose,

}: Props) {


  const [
    selectedId,
    setSelectedId,
  ] = useState(
    evidence[0]?.id
  );


  const selectedEvidence =
    evidence.find(
      item =>
        item.id === selectedId
    ) ??
    evidence[0];


  const successCount =
    useMemo(
      () =>
        evidence.filter(
          item =>
            item.status === "SUCCESS"
        ).length,
      [evidence]
    );


  const failedCount =
    useMemo(
      () =>
        evidence.filter(
          item =>
            item.status === "FAILED"
        ).length,
      [evidence]
    );


  const deniedCount =
    useMemo(
      () =>
        evidence.filter(
          item =>
            item.status === "DENIED"
        ).length,
      [evidence]
    );


  return (

    <section
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 300,

        display: "flex",
        flexDirection: "column",

        width: "100%",
        height: "100%",

        boxSizing: "border-box",

        overflow: "hidden",

        background:
          "linear-gradient(135deg, rgba(7,13,25,0.99), rgba(13,22,40,0.98))",

        color:
          "rgba(255,255,255,0.92)",

        fontFamily:
          "Inter, ui-sans-serif, system-ui, sans-serif",

        pointerEvents: "auto",
      }}
    >

      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",

          padding:
            "18px 22px",

          borderBottom:
            "1px solid rgba(255,255,255,0.08)",

          flexShrink: 0,
        }}
      >

        <div>

          <div
            style={{
              fontSize: "10px",
              letterSpacing: "0.16em",
              textTransform: "uppercase",

              color:
                "rgba(255,255,255,0.40)",
            }}
          >
            OBSERVATION SPACE
          </div>


          <div
            style={{
              marginTop: "4px",

              fontSize: "22px",
              fontWeight: 600,

              letterSpacing: "-0.02em",
            }}
          >
            Evidence
          </div>

        </div>


        <button
          type="button"
          onClick={onClose}
          style={{
            border:
              "1px solid rgba(255,255,255,0.14)",

            borderRadius: "8px",

            padding:
              "7px 12px",

            background:
              "rgba(255,255,255,0.05)",

            color:
              "rgba(255,255,255,0.76)",

            cursor: "pointer",

            fontSize: "12px",
          }}
        >
          Close
        </button>

      </header>


      <main
        style={{
          display: "flex",
          flexDirection: "column",

          gap: "16px",

          padding:
            "18px 22px",

          minHeight: 0,

          flex: 1,

          overflow: "auto",
        }}
      >

        <div
          style={{
            display: "grid",

            gridTemplateColumns:
              "repeat(4, minmax(0, 1fr))",

            gap: "10px",
          }}
        >

          <SummaryCard
            label="Captures"
            value={String(evidence.length)}
          />

          <SummaryCard
            label="Success"
            value={String(successCount)}
          />

          <SummaryCard
            label="Failed"
            value={String(failedCount)}
          />

          <SummaryCard
            label="Denied"
            value={String(deniedCount)}
          />

        </div>


        {
          evidence.length === 0

          ?

          (
            <EmptyState />
          )

          :

          (

            <div
              style={{
                display: "grid",

                gridTemplateColumns:
                  "minmax(250px, 0.8fr) minmax(0, 1.5fr)",

                gap: "14px",

                minHeight: "420px",
              }}
            >

              <section
                style={{
                  minWidth: 0,

                  border:
                    "1px solid rgba(255,255,255,0.08)",

                  borderRadius: "12px",

                  background:
                    "rgba(255,255,255,0.025)",

                  overflow: "hidden",
                }}
              >

                <div
                  style={{
                    padding:
                      "13px 15px",

                    borderBottom:
                      "1px solid rgba(255,255,255,0.07)",

                    fontSize: "10px",

                    letterSpacing:
                      "0.12em",

                    textTransform:
                      "uppercase",

                    color:
                      "rgba(255,255,255,0.42)",
                  }}
                >
                  Capture Stream
                </div>


                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",

                    gap: "4px",

                    padding: "8px",

                    overflow: "auto",
                  }}
                >

                  {
                    evidence.map(
                      item => {

                        const selected =
                          item.id === selectedEvidence?.id;


                        return (

                          <button
                            key={item.id}
                            type="button"

                            onClick={() =>
                              setSelectedId(
                                item.id
                              )
                            }

                            style={{
                              width: "100%",

                              textAlign: "left",

                              padding:
                                "11px 12px",

                              border:
                                selected
                                  ? "1px solid rgba(120,180,255,0.28)"
                                  : "1px solid transparent",

                              borderRadius:
                                "9px",

                              background:
                                selected
                                  ? "rgba(90,150,255,0.10)"
                                  : "transparent",

                              color:
                                "rgba(255,255,255,0.86)",

                              cursor:
                                "pointer",
                            }}
                          >

                            <div
                              style={{
                                display: "flex",

                                alignItems:
                                  "center",

                                justifyContent:
                                  "space-between",

                                gap: "10px",
                              }}
                            >

                              <span
                                style={{
                                  fontSize: "12px",
                                  fontWeight: 500,
                                }}
                              >
                                {item.action}
                              </span>


                              <StatusDot
                                status={
                                  item.status
                                }
                              />

                            </div>


                            <div
                              style={{
                                marginTop:
                                  "5px",

                                fontSize:
                                  "10px",

                                color:
                                  "rgba(255,255,255,0.36)",
                              }}
                            >
                              {item.timestamp}
                            </div>

                          </button>

                        );

                      }
                    )

                  }

                </div>

              </section>


              <section
                style={{
                  minWidth: 0,

                  border:
                    "1px solid rgba(255,255,255,0.08)",

                  borderRadius: "12px",

                  background:
                    "rgba(255,255,255,0.025)",

                  padding: "20px",
                }}
              >

                {
                  selectedEvidence && (

                    <>

                      <div
                        style={{
                          display: "flex",

                          alignItems:
                            "flex-start",

                          justifyContent:
                            "space-between",

                          gap: "16px",
                        }}
                      >

                        <div>

                          <div
                            style={{
                              fontSize: "10px",

                              letterSpacing:
                                "0.14em",

                              color:
                                "rgba(255,255,255,0.38)",
                            }}
                          >
                            {selectedEvidence.source}
                          </div>


                          <h2
                            style={{
                              margin:
                                "6px 0 0",

                              fontSize: "20px",

                              fontWeight: 600,

                              letterSpacing:
                                "-0.02em",
                            }}
                          >
                            {selectedEvidence.action}
                          </h2>

                        </div>


                        <StatusBadge
                          status={
                            selectedEvidence.status
                          }
                        />

                      </div>


                      <Detail
                        label="Runtime Message"
                      >

                        <p
                          style={{
                            margin: 0,

                            lineHeight: 1.6,

                            fontSize: "13px",

                            color:
                              "rgba(255,255,255,0.68)",
                          }}
                        >
                          {
                            selectedEvidence.message
                          }
                        </p>

                      </Detail>


                      <Detail
                        label="Timestamp"
                      >

                        <CodeValue>
                          {
                            selectedEvidence.timestamp
                          }
                        </CodeValue>

                      </Detail>


                      <Detail
                        label="Source"
                      >

                        <CodeValue>
                          {
                            selectedEvidence.source
                          }
                        </CodeValue>

                      </Detail>


                      {
                        selectedEvidence.metadata && (

                          <Detail
                            label="Runtime Metadata"
                          >

                            <pre
                              style={{
                                margin: 0,

                                padding:
                                  "12px",

                                borderRadius:
                                  "8px",

                                background:
                                  "rgba(0,0,0,0.20)",

                                border:
                                  "1px solid rgba(255,255,255,0.06)",

                                fontFamily:
                                  "ui-monospace, SFMono-Regular, Consolas, monospace",

                                fontSize: "11px",

                                lineHeight: 1.55,

                                color:
                                  "rgba(255,255,255,0.58)",

                                whiteSpace:
                                  "pre-wrap",

                                overflow:
                                  "auto",
                              }}
                            >
                              {
                                JSON.stringify(
                                  selectedEvidence.metadata,
                                  null,
                                  2
                                )
                              }
                            </pre>

                          </Detail>

                        )
                      }

                    </>

                  )
                }

              </section>

            </div>

          )

        }

      </main>

    </section>

  );

}


function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {

  return (

    <div
      style={{
        padding:
          "13px 15px",

        border:
          "1px solid rgba(255,255,255,0.08)",

        borderRadius: "10px",

        background:
          "rgba(255,255,255,0.025)",
      }}
    >

      <div
        style={{
          fontSize: "9px",

          letterSpacing:
            "0.12em",

          textTransform:
            "uppercase",

          color:
            "rgba(255,255,255,0.36)",
        }}
      >
        {label}
      </div>


      <div
        style={{
          marginTop: "5px",

          fontSize: "19px",

          fontWeight: 600,
        }}
      >
        {value}
      </div>

    </div>

  );

}


function StatusDot({
  status,
}: {
  status: string;
}) {

  const success =
    status === "SUCCESS";


  return (

    <span
      title={status}
      style={{
        width: "7px",
        height: "7px",

        flexShrink: 0,

        borderRadius: "50%",

        background:
          success
            ? "rgba(100,220,160,0.9)"
            : "rgba(255,190,90,0.85)",

        boxShadow:
          success
            ? "0 0 8px rgba(100,220,160,0.35)"
            : "0 0 8px rgba(255,190,90,0.25)",
      }}
    />

  );

}


function StatusBadge({
  status,
}: {
  status: string;
}) {

  return (

    <span
      style={{
        display: "inline-flex",

        alignItems: "center",

        padding:
          "5px 9px",

        borderRadius:
          "999px",

        background:
          "rgba(255,255,255,0.06)",

        border:
          "1px solid rgba(255,255,255,0.08)",

        fontSize: "10px",

        letterSpacing:
          "0.08em",

        color:
          "rgba(255,255,255,0.58)",
      }}
    >
      {status}
    </span>

  );

}


function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {

  return (

    <div
      style={{
        marginTop: "22px",
      }}
    >

      <div
        style={{
          marginBottom: "8px",

          fontSize: "10px",

          letterSpacing:
            "0.12em",

          textTransform:
            "uppercase",

          color:
            "rgba(255,255,255,0.36)",
        }}
      >
        {label}
      </div>

      {children}

    </div>

  );

}


function CodeValue({
  children,
}: {
  children: React.ReactNode;
}) {

  return (

    <div
      style={{
        padding:
          "10px 12px",

        borderRadius: "8px",

        background:
          "rgba(0,0,0,0.18)",

        border:
          "1px solid rgba(255,255,255,0.06)",

        fontFamily:
          "ui-monospace, SFMono-Regular, Consolas, monospace",

        fontSize: "11px",

        color:
          "rgba(255,255,255,0.58)",
      }}
    >
      {children}
    </div>

  );

}


function EmptyState() {

  return (

    <div
      style={{
        flex: 1,

        minHeight: "320px",

        display: "flex",

        alignItems: "center",

        justifyContent: "center",

        border:
          "1px solid rgba(255,255,255,0.08)",

        borderRadius: "12px",

        background:
          "rgba(255,255,255,0.025)",

        color:
          "rgba(255,255,255,0.35)",

        fontSize: "13px",
      }}
    >
      No evidence captured yet.
    </div>

  );

}