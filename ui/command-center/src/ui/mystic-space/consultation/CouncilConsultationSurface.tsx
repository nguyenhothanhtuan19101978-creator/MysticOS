import {
  useState,
} from "react";

import {
  CouncilConsultationSurface as ConsultationRuntime,
} from "../../../core/bicanh/consultation/surface/CouncilConsultationSurface";

import type {
  BicanhQuestionKind,
} from "../../../core/bicanh/consultation/BicanhConsultationContract";

import type {
  CouncilConsultationSurfaceState,
} from "../../../core/bicanh/consultation/surface/CouncilConsultationSurfaceContract";

import {
  securityContextManager,
} from "../../../core/security";


console.log("[CDP-PROBE] UI-MODULE-IDENTITY:20260908-A");

const consultation =
  new ConsultationRuntime();


export function CouncilConsultationSurface() {

  const [
    question,
    setQuestion,
  ] = useState<string>("");


  const [
    kind,
    setKind,
  ] = useState<BicanhQuestionKind>("HOW");


  const [
    answer,
    setAnswer,
  ] = useState<CouncilConsultationSurfaceState | null>(null);


  const [
    collapsed,
    setCollapsed,
  ] = useState<boolean>(false);


  async function ask() {

    console.log("[CDP-PROBE] UI:ASK-INVOKED", {
      question,
      kind,
    });

    const trimmed =
      question.trim();


    if (!trimmed) {
      console.log("[CDP-PROBE] UI:ASK-EMPTY");
      return;
    }


    console.log("[CDP-PROBE] UI:ask-enter");

    const securityContext =
      securityContextManager.getContext();


    const result =
      await consultation.ask({

        requester:
          "council.surface",

        question:
          trimmed,

        kind,

        securityContext,

      });


    console.log("[CDP-PROBE] UI:ask-after");

    setAnswer(result);

  }


  return (
    <section
      style={{
        width:
          collapsed
            ? "auto"
            : "100%",

        maxWidth:
          collapsed
            ? "none"
            : 720,

        padding:
          collapsed
            ? 0
            : 24,

        border:
          collapsed
            ? "none"
            : "1px solid rgba(255,255,255,0.12)",

        borderRadius:
          collapsed
            ? 0
            : 16,

        background:
          collapsed
            ? "transparent"
            : "rgba(8,10,18,0.78)",

        color: "#fff",

        backdropFilter:
          collapsed
            ? "none"
            : "blur(14px)",
      }}
    >

      {!collapsed && (

        <div
          style={{
            marginBottom: 16,
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 12,
            }}
          >

            <div>

              <div
                style={{
                  fontSize: 12,
                  letterSpacing: 2,
                  opacity: 0.55,
                  textTransform: "uppercase",
                }}
              >
                Bí Cảnh Consultation
              </div>


              <h2
                style={{
                  margin:
                    "6px 0 4px",
                }}
              >
                Council → Bí Cảnh
              </h2>

            </div>


            <button
              type="button"
              onClick={() =>
                setCollapsed(true)
              }
              aria-label="Thu nhỏ Bí Cảnh Consultation"
              title="Thu nhỏ"
              style={{
                flexShrink: 0,
                padding:
                  "6px 10px",
                borderRadius: 8,
                border:
                  "1px solid rgba(255,255,255,0.14)",
                background:
                  "transparent",
                color: "#fff",
                cursor: "pointer",
                fontSize: 16,
                lineHeight: 1,
              }}
            >
              −
            </button>

          </div>


          <div
            style={{
              fontSize: 13,
              opacity: 0.65,
            }}
          >
            Hỏi Bí Cảnh khi Hội đồng cần
            biết làm thế nào, ở đâu hoặc
            bằng chứng ở đâu.
          </div>

        </div>

      )}


      {collapsed && (

        <button
          type="button"
          onClick={() =>
            setCollapsed(false)
          }
          aria-label="Mở Bí Cảnh Consultation"
          title="Mở Consultation"
          style={{
            width: 40,
            height: 40,
            padding: 0,
            borderRadius: 10,
            border:
              "1px solid rgba(255,255,255,0.14)",
            background:
              "rgba(8,10,18,0.78)",
            color: "#fff",
            cursor: "pointer",
            fontSize: 22,
            lineHeight: 1,
            backdropFilter:
              "blur(14px)",
          }}
        >
          +
        </button>

      )}


      {!collapsed && (

        <>

          <div
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 10,
              flexWrap: "wrap",
            }}
          >

            {(
              [
                "HOW",
                "WHERE",
                "WHY",
                "STATUS",
                "EVIDENCE",
              ] as BicanhQuestionKind[]
            ).map((item) => (

              <button
                key={item}
                type="button"
                onClick={() =>
                  setKind(item)
                }
                style={{
                  padding:
                    "6px 10px",
                  borderRadius: 8,
                  border:
                    "1px solid rgba(255,255,255,0.14)",
                  background:
                    kind === item
                      ? "rgba(255,255,255,0.16)"
                      : "transparent",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                {item}
              </button>

            ))}

          </div>


          <div
            style={{
              display: "flex",
              gap: 10,
            }}
          >

            <input
              value={question}
              onChange={(event) => {
                console.log(
                  "[CDP-PROBE] UI:INPUT-CHANGE",
                  event.target.value,
                );
                setQuestion(event.target.value);
              }}
              onKeyDown={(event) => {

                if (
                  event.key === "Enter"
                ) {
                  void ask();
                }

              }}
              placeholder="Hỏi Bí Cảnh..."
              style={{
                flex: 1,
                padding:
                  "12px 14px",
                borderRadius: 10,
                border:
                  "1px solid rgba(255,255,255,0.14)",
                background:
                  "rgba(255,255,255,0.05)",
                color: "#fff",
                outline: "none",
              }}
            />


            <button
              type="button"
              onClick={() => {
                console.log(
                  "[CDP-PROBE] UI:BUTTON-CLICK",
                );
                void ask();
              }}
              style={{
                padding:
                  "0 18px",
                borderRadius: 10,
                border: "none",
                background:
                  "rgba(255,255,255,0.16)",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              Hỏi
            </button>

          </div>


          {answer && (

            <div
              style={{
                marginTop: 20,
                paddingTop: 18,
                borderTop:
                  "1px solid rgba(255,255,255,0.10)",
              }}
            >

              <div
                style={{
                  fontSize: 11,
                  letterSpacing: 1.5,
                  opacity: 0.5,
                  marginBottom: 8,
                }}
              >
                BÍ CẢNH RESPONSE
              </div>


              {answer.status === "ASKING" && (

                <div
                  style={{
                    opacity: 0.65,
                  }}
                >
                  Bí Cảnh đang xử lý...
                </div>

              )}


              {answer.status === "ERROR" && (

                <div
                  style={{
                    opacity: 0.75,
                  }}
                >
                  Không thể nhận phản hồi từ Bí Cảnh.
                </div>

              )}


              {answer.status === "ANSWERED" && (

                <>

                  <div
                    style={{
                      lineHeight: 1.6,
                    }}
                  >
                    {answer.answer ??
                      "Không có câu trả lời."}
                  </div>


                  <div
                    style={{
                      marginTop: 14,
                      fontSize: 12,
                      opacity: 0.7,
                    }}
                  >
                    Grounded:{" "}
                    {answer.grounded
                      ? "YES"
                      : "NO"}
                  </div>


                  {answer.references.length >
                    0 && (

                    <div
                      style={{
                        marginTop: 12,
                      }}
                    >

                      <div
                        style={{
                          fontSize: 11,
                          opacity: 0.5,
                          marginBottom: 6,
                        }}
                      >
                        REFERENCES
                      </div>


                      {answer.references.map(
                        (reference) => (

                          <div
                            key={reference}
                            style={{
                              fontFamily:
                                "monospace",
                              fontSize: 12,
                              opacity: 0.75,
                              marginBottom: 4,
                            }}
                          >
                            {reference}
                          </div>

                        ),
                      )}

                    </div>

                  )}

                </>

              )}

            </div>

          )}

        </>

      )}

    </section>
  );
}