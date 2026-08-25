import {
  useMemo,
  useState,
} from "react";

import {
  MysticMemoryCapabilityService,
} from "../../../core/memory/MysticMemoryCapabilityService";

import type {
  MysticCapabilityRecord,
} from "../../../core/memory/MysticCapabilityRegistryContract";


const memoryService =
  new MysticMemoryCapabilityService();


interface Props {
  onClose: () => void;
}


type MemoryView =
  | "OVERVIEW"
  | "FUNCTIONS"
  | "DOMAINS";


type StatusFilter =
  | "ALL"
  | "ONLINE"
  | "AVAILABLE"
  | "INITIALIZING"
  | "UNKNOWN";


export function MemoryDashboard({
  onClose,
}: Props) {

  const capabilities =
    useMemo(
      () =>
        memoryService.getCapabilities(),
      []
    );


  const [
    selectedId,
    setSelectedId,
  ] = useState<string | undefined>(
    capabilities[0]?.id
  );


  const [
    query,
    setQuery,
  ] = useState("");


  const [
    statusFilter,
    setStatusFilter,
  ] = useState<StatusFilter>("ALL");


  const [
    view,
    setView,
  ] = useState<MemoryView>("OVERVIEW");


  const filteredCapabilities =
    useMemo(
      () =>
        capabilities.filter(
          capability => {

            const normalizedQuery =
              query
                .trim()
                .toLowerCase();


            const matchesQuery =
              normalizedQuery === "" ||
              capability.name
                .toLowerCase()
                .includes(normalizedQuery) ||
              capability.domain
                .toLowerCase()
                .includes(normalizedQuery) ||
              capability.description
                .toLowerCase()
                .includes(normalizedQuery) ||
              capability.syntax
                .toLowerCase()
                .includes(normalizedQuery) ||
              capability.executionPath
                .toLowerCase()
                .includes(normalizedQuery);


            const matchesStatus =
              statusFilter === "ALL" ||
              capability.status ===
                statusFilter;


            return (
              matchesQuery &&
              matchesStatus
            );

          }
        ),
      [
        capabilities,
        query,
        statusFilter,
      ]
    );


  const selectedCapability =
    capabilities.find(
      capability =>
        capability.id ===
        selectedId
    ) ??
    capabilities[0];


  const onlineCount =
    capabilities.filter(
      capability =>
        capability.status ===
        "ONLINE"
    ).length;


  const availableCount =
    capabilities.filter(
      capability =>
        capability.status ===
        "AVAILABLE"
    ).length;


  const initializingCount =
    capabilities.filter(
      capability =>
        capability.status ===
        "INITIALIZING"
    ).length;


  const domainCount =
    new Set(
      capabilities.map(
        capability =>
          capability.domain
      )
    ).size;


  const domains =
    Array.from(
      new Set(
        capabilities.map(
          capability =>
            capability.domain
        )
      )
    );


  function selectCapability(
    id: string
  ) {

    setSelectedId(id);

    setView(
      "FUNCTIONS"
    );

  }


  return (

    <section
      style={{
        position: "absolute",

        inset: 0,

        zIndex: 1,

        display: "flex",

        flexDirection: "column",

        width: "100%",

        height: "100%",

        minWidth: 0,

        minHeight: 0,

        boxSizing: "border-box",

        overflow: "hidden",

        background:
          "linear-gradient(135deg, rgba(7,12,24,0.99), rgba(14,23,42,0.98))",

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

          justifyContent:
            "space-between",

          gap: "20px",

          padding:
            "16px 20px",

          flexShrink: 0,

          borderBottom:
            "1px solid rgba(255,255,255,0.08)",
        }}
      >

        <div>

          <div
            style={{
              fontSize: "9px",

              letterSpacing:
                "0.18em",

              textTransform:
                "uppercase",

              color:
                "rgba(255,255,255,0.38)",
            }}
          >
            MEMORY SPACE
          </div>


          <div
            style={{
              marginTop: "3px",

              fontSize: "20px",

              fontWeight: 600,

              letterSpacing:
                "-0.02em",
            }}
          >
            System Memory
          </div>


          <div
            style={{
              marginTop: "4px",

              fontSize: "10px",

              color:
                "rgba(255,255,255,0.32)",
            }}
          >
            Function → Syntax → Execution Path
          </div>

        </div>


        <button
          type="button"
          onClick={onClose}
          style={{
            border:
              "1px solid rgba(255,255,255,0.12)",

            borderRadius: "7px",

            padding:
              "7px 12px",

            background:
              "rgba(255,255,255,0.045)",

            color:
              "rgba(255,255,255,0.72)",

            cursor: "pointer",

            fontSize: "11px",
          }}
        >
          Close
        </button>

      </header>


      <main
        style={{
          flex: 1,

          minHeight: 0,

          display: "flex",

          flexDirection: "column",

          gap: "14px",

          padding:
            "16px 20px",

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
            label="Functions"
            value={
              String(
                capabilities.length
              )
            }
          />


          <SummaryCard
            label="Online"
            value={
              String(
                onlineCount
              )
            }
          />


          <SummaryCard
            label="Available"
            value={
              String(
                availableCount
              )
            }
          />


          <SummaryCard
            label="Domains"
            value={
              String(
                domainCount
              )
            }
          />

        </div>


        <nav
          style={{
            display: "flex",

            alignItems: "center",

            gap: "5px",

            padding: "4px",

            width: "fit-content",

            border:
              "1px solid rgba(255,255,255,0.07)",

            borderRadius: "9px",

            background:
              "rgba(255,255,255,0.025)",
          }}
        >

          {
            (
              [
                [
                  "OVERVIEW",
                  "Overview",
                ],

                [
                  "FUNCTIONS",
                  "Functions",
                ],

                [
                  "DOMAINS",
                  "Domains",
                ],
              ] as const
            ).map(
              ([value, label]) => (

                <button
                  key={value}
                  type="button"
                  onClick={() =>
                    setView(value)
                  }
                  style={{
                    border:
                      view === value
                        ? "1px solid rgba(120,180,255,0.18)"
                        : "1px solid transparent",

                    borderRadius: "6px",

                    padding:
                      "6px 10px",

                    background:
                      view === value
                        ? "rgba(90,150,255,0.10)"
                        : "transparent",

                    color:
                      view === value
                        ? "rgba(255,255,255,0.88)"
                        : "rgba(255,255,255,0.42)",

                    cursor: "pointer",

                    fontSize: "10px",

                    letterSpacing:
                      "0.06em",
                  }}
                >
                  {label}
                </button>

              )
            )
          }

        </nav>


        {
          view === "OVERVIEW" && (

            <Overview
              capabilities={
                capabilities
              }

              onlineCount={
                onlineCount
              }

              availableCount={
                availableCount
              }

              initializingCount={
                initializingCount
              }

              domainCount={
                domainCount
              }

              onOpenFunctions={() =>
                setView(
                  "FUNCTIONS"
                )
              }

              onOpenDomains={() =>
                setView(
                  "DOMAINS"
                )
              }
            />

          )
        }


        {
          view === "FUNCTIONS" && (

            <FunctionsView
              capabilities={
                filteredCapabilities
              }

              selectedId={
                selectedCapability?.id
              }

              query={
                query
              }

              statusFilter={
                statusFilter
              }

              onQueryChange={
                setQuery
              }

              onStatusChange={
                setStatusFilter
              }

              onSelect={
                selectCapability
              }

              selectedCapability={
                selectedCapability
              }
            />

          )
        }


        {
          view === "DOMAINS" && (

            <DomainsView
              domains={
                domains
              }

              capabilities={
                capabilities
              }

              onSelect={
                selectCapability
              }

            />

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
          "12px 14px",

        border:
          "1px solid rgba(255,255,255,0.07)",

        borderRadius: "9px",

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
            "rgba(255,255,255,0.34)",
        }}
      >
        {label}
      </div>


      <div
        style={{
          marginTop: "4px",

          fontSize: "18px",

          fontWeight: 600,
        }}
      >
        {value}
      </div>

    </div>

  );

}


function Overview({
  capabilities,
  onlineCount,
  availableCount,
  initializingCount,
  domainCount,
  onOpenFunctions,
  onOpenDomains,
}: {
  capabilities:
    readonly MysticCapabilityRecord[];

  onlineCount: number;

  availableCount: number;

  initializingCount: number;

  domainCount: number;

  onOpenFunctions: () => void;

  onOpenDomains: () => void;
}) {

  return (

    <div
      style={{
        display: "grid",

        gridTemplateColumns:
          "minmax(0, 1.4fr) minmax(280px, 0.8fr)",

        gap: "12px",

        minHeight: "300px",
      }}
    >

      <Panel title="Memory Overview">

        <div
          style={{
            display: "grid",

            gridTemplateColumns:
              "1fr 1fr",

            gap: "10px",
          }}
        >

          <Metric
            label="Functions"
            value={
              String(
                capabilities.length
              )
            }
          />


          <Metric
            label="Online"
            value={
              String(
                onlineCount
              )
            }
          />


          <Metric
            label="Available"
            value={
              String(
                availableCount
              )
            }
          />


          <Metric
            label="Initializing"
            value={
              String(
                initializingCount
              )
            }
          />

        </div>


        <div
          style={{
            marginTop: "18px",

            padding:
              "12px",

            borderRadius: "8px",

            border:
              "1px solid rgba(120,180,255,0.10)",

            background:
              "rgba(90,150,255,0.035)",
          }}
        >

          <div
            style={{
              fontSize: "10px",

              letterSpacing:
                "0.10em",

              textTransform:
                "uppercase",

              color:
                "rgba(255,255,255,0.38)",
            }}
          >
            System Memory Model
          </div>


          <div
            style={{
              marginTop: "8px",

              fontFamily:
                "ui-monospace, SFMono-Regular, Consolas, monospace",

              fontSize: "12px",

              color:
                "rgba(255,255,255,0.70)",
            }}
          >
            Function
            {" → "}
            Syntax
            {" → "}
            Execution Path
          </div>


          <div
            style={{
              marginTop: "8px",

              fontSize: "11px",

              lineHeight: 1.6,

              color:
                "rgba(255,255,255,0.42)",
            }}
          >
            System Memory records what MysticOS
            can do, the syntax associated with
            that function, and the concrete source
            path behind it.
          </div>

        </div>

      </Panel>


      <Panel title="Quick Access">

        <ActionRow
          label="Browse functions"
          description={
            `${capabilities.length} registered functions`
          }
          onClick={
            onOpenFunctions
          }
        />


        <ActionRow
          label="Browse domains"
          description={
            `${domainCount} functional domains`
          }
          onClick={
            onOpenDomains
          }
        />

      </Panel>

    </div>

  );

}


function FunctionsView({
  capabilities,
  selectedId,
  query,
  statusFilter,
  onQueryChange,
  onStatusChange,
  onSelect,
  selectedCapability,
}: {
  capabilities:
    readonly MysticCapabilityRecord[];

  selectedId?: string;

  query: string;

  statusFilter: StatusFilter;

  onQueryChange: (
    value: string
  ) => void;

  onStatusChange: (
    value: StatusFilter
  ) => void;

  onSelect: (
    id: string
  ) => void;

  selectedCapability?:
    MysticCapabilityRecord;
}) {

  return (

    <div
      style={{
        display: "grid",

        gridTemplateColumns:
          "minmax(270px, 0.8fr) minmax(0, 1.5fr)",

        gap: "12px",

        minHeight: "390px",
      }}
    >

      <Panel title="Functions">

        <div
          style={{
            display: "flex",

            gap: "7px",

            marginBottom: "9px",
          }}
        >

          <input
            value={query}
            onChange={event =>
              onQueryChange(
                event.target.value
              )
            }
            placeholder="Search function, syntax or path..."
            style={{
              minWidth: 0,

              flex: 1,

              border:
                "1px solid rgba(255,255,255,0.08)",

              borderRadius: "7px",

              padding:
                "7px 9px",

              outline: "none",

              background:
                "rgba(0,0,0,0.18)",

              color:
                "rgba(255,255,255,0.8)",

              fontSize: "11px",
            }}
          />


          <select
            value={statusFilter}
            onChange={event =>
              onStatusChange(
                event.target.value as
                  StatusFilter
              )
            }
            style={{
              width: "105px",

              border:
                "1px solid rgba(255,255,255,0.08)",

              borderRadius: "7px",

              padding:
                "7px",

              background:
                "rgba(12,20,35,0.95)",

              color:
                "rgba(255,255,255,0.7)",

              fontSize: "10px",
            }}
          >

            <option value="ALL">
              All
            </option>

            <option value="ONLINE">
              Online
            </option>

            <option value="AVAILABLE">
              Available
            </option>

            <option value="INITIALIZING">
              Initializing
            </option>

            <option value="UNKNOWN">
              Unknown
            </option>

          </select>

        </div>


        <div
          style={{
            display: "flex",

            flexDirection: "column",

            gap: "3px",

            overflow: "auto",
          }}
        >

          {
            capabilities.map(
              capability => (

                <button
                  key={
                    capability.id
                  }

                  type="button"

                  onClick={() =>
                    onSelect(
                      capability.id
                    )
                  }

                  style={{
                    width: "100%",

                    textAlign: "left",

                    border:
                      capability.id ===
                      selectedId
                        ? "1px solid rgba(120,180,255,0.20)"
                        : "1px solid transparent",

                    borderRadius: "7px",

                    padding:
                      "9px 10px",

                    background:
                      capability.id ===
                      selectedId
                        ? "rgba(90,150,255,0.08)"
                        : "transparent",

                    color:
                      "rgba(255,255,255,0.78)",

                    cursor: "pointer",
                  }}
                >

                  <div
                    style={{
                      display: "flex",

                      justifyContent:
                        "space-between",

                      gap: "8px",
                    }}
                  >

                    <span
                      style={{
                        fontSize: "11px",

                        fontWeight: 500,
                      }}
                    >
                      {
                        capability.name
                      }
                    </span>


                    <StatusDot
                      status={
                        capability.status
                      }
                    />

                  </div>


                  <div
                    style={{
                      marginTop: "3px",

                      fontSize: "9px",

                      letterSpacing:
                        "0.08em",

                      color:
                        "rgba(255,255,255,0.32)",
                    }}
                  >
                    {
                      capability.domain
                    }
                  </div>


                  <div
                    style={{
                      marginTop: "5px",

                      fontFamily:
                        "ui-monospace, SFMono-Regular, Consolas, monospace",

                      fontSize: "9px",

                      color:
                        "rgba(120,180,255,0.48)",

                      overflowWrap:
                        "anywhere",
                    }}
                  >
                    {
                      capability.syntax
                    }
                  </div>

                </button>

              )
            )
          }


          {
            capabilities.length === 0 && (

              <EmptyState
                text="No matching functions."
              />

            )
          }

        </div>

      </Panel>


      <Panel title="Function Detail">

        {
          selectedCapability ? (

            <CapabilityDetail
              capability={
                selectedCapability
              }
            />

          ) : (

            <EmptyState
              text="Select a function."
            />

          )
        }

      </Panel>

    </div>

  );

}


function CapabilityDetail({
  capability,
}: {
  capability:
    MysticCapabilityRecord;
}) {

  return (

    <div>

      <div
        style={{
          display: "flex",

          alignItems: "flex-start",

          justifyContent:
            "space-between",

          gap: "15px",
        }}
      >

        <div>

          <div
            style={{
              fontSize: "9px",

              letterSpacing:
                "0.14em",

              color:
                "rgba(255,255,255,0.32)",
            }}
          >
            {
              capability.domain
            }
          </div>


          <h2
            style={{
              margin:
                "5px 0 0",

              fontSize: "19px",

              fontWeight: 600,

              letterSpacing:
                "-0.02em",
            }}
          >
            {
              capability.name
            }
          </h2>

        </div>


        <StatusBadge
          status={
            capability.status
          }
        />

      </div>


      <DetailBlock
        label="Function"
      >

        {
          capability.description
        }

      </DetailBlock>


      <DetailBlock
        label="Syntax"
      >

        <CodeValue>
          {
            capability.syntax
          }
        </CodeValue>

      </DetailBlock>


      <DetailBlock
        label="Execution Path"
      >

        <CodeValue>
          {
            capability.executionPath
          }
        </CodeValue>

      </DetailBlock>


      {
        capability.evidence && (

          <DetailBlock
            label="Evidence"
          >

            <CodeValue>
              {
                capability.evidence
              }
            </CodeValue>

          </DetailBlock>

        )
      }


      <div
        style={{
          display: "grid",

          gridTemplateColumns:
            "1fr 1fr",

          gap: "8px",

          marginTop: "18px",
        }}
      >

        <InfoCell
          label="Domain"
          value={
            capability.domain
          }
        />


        <InfoCell
          label="Registered"
          value={
            capability.registeredAt
          }
        />

      </div>

    </div>

  );

}


function DomainsView({
  domains,
  capabilities,
  onSelect,
}: {
  domains:
    readonly string[];

  capabilities:
    readonly MysticCapabilityRecord[];

  onSelect: (
    id: string
  ) => void;
}) {

  return (

    <div
      style={{
        display: "grid",

        gridTemplateColumns:
          "repeat(auto-fit, minmax(220px, 1fr))",

        gap: "10px",
      }}
    >

      {
        domains.map(
          domain => {

            const domainCapabilities =
              capabilities.filter(
                capability =>
                  capability.domain ===
                  domain
              );


            return (

              <Panel
                key={domain}
                title={domain}
              >

                <div
                  style={{
                    marginBottom:
                      "10px",

                    fontSize: "10px",

                    color:
                      "rgba(255,255,255,0.32)",
                  }}
                >
                  {
                    domainCapabilities.length
                  }
                  {" "}
                  function
                  {
                    domainCapabilities.length === 1
                      ? ""
                      : "s"
                  }
                </div>


                {
                  domainCapabilities.map(
                    capability => (

                      <button
                        key={
                          capability.id
                        }

                        type="button"

                        onClick={() =>
                          onSelect(
                            capability.id
                          )
                        }

                        style={{
                          display: "block",

                          width: "100%",

                          textAlign: "left",

                          border: 0,

                          borderRadius: "6px",

                          padding:
                            "9px",

                          marginBottom:
                            "4px",

                          background:
                            "rgba(255,255,255,0.025)",

                          color:
                            "rgba(255,255,255,0.68)",

                          cursor:
                            "pointer",

                          fontSize: "10px",
                        }}
                      >

                        <div
                          style={{
                            fontWeight:
                              500,
                          }}
                        >
                          {
                            capability.name
                          }
                        </div>


                        <div
                          style={{
                            marginTop:
                              "4px",

                            fontFamily:
                              "ui-monospace, SFMono-Regular, Consolas, monospace",

                            fontSize:
                              "8px",

                            color:
                              "rgba(120,180,255,0.44)",

                            overflowWrap:
                              "anywhere",
                          }}
                        >
                          {
                            capability.executionPath
                          }
                        </div>

                      </button>

                    )
                  )
                }

              </Panel>

            );

          }
        )
      }

    </div>

  );

}


function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {

  return (

    <section
      style={{
        minWidth: 0,

        border:
          "1px solid rgba(255,255,255,0.07)",

        borderRadius: "10px",

        background:
          "rgba(255,255,255,0.022)",

        padding: "14px",

        overflow: "hidden",
      }}
    >

      <div
        style={{
          marginBottom: "12px",

          fontSize: "9px",

          letterSpacing:
            "0.13em",

          textTransform:
            "uppercase",

          color:
            "rgba(255,255,255,0.34)",
        }}
      >
        {title}
      </div>


      {children}

    </section>

  );

}


function Metric({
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
          "12px",

        borderRadius: "8px",

        background:
          "rgba(255,255,255,0.025)",

        border:
          "1px solid rgba(255,255,255,0.05)",
      }}
    >

      <div
        style={{
          fontSize: "9px",

          color:
            "rgba(255,255,255,0.34)",
        }}
      >
        {label}
      </div>


      <div
        style={{
          marginTop: "4px",

          fontSize: "17px",

          fontWeight: 600,
        }}
      >
        {value}
      </div>

    </div>

  );

}


function ActionRow({
  label,
  description,
  onClick,
}: {
  label: string;
  description: string;
  onClick: () => void;
}) {

  return (

    <button
      type="button"
      onClick={onClick}
      style={{
        display: "block",

        width: "100%",

        textAlign: "left",

        border: 0,

        borderRadius: "7px",

        padding: "10px",

        marginBottom: "5px",

        background:
          "rgba(255,255,255,0.025)",

        color:
          "rgba(255,255,255,0.76)",

        cursor: "pointer",
      }}
    >

      <div
        style={{
          fontSize: "11px",

          fontWeight: 500,
        }}
      >
        {label}
      </div>


      <div
        style={{
          marginTop: "3px",

          fontSize: "9px",

          color:
            "rgba(255,255,255,0.32)",
        }}
      >
        {description}
      </div>

    </button>

  );

}


function DetailBlock({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {

  return (

    <div
      style={{
        marginTop: "18px",
      }}
    >

      <div
        style={{
          marginBottom: "6px",

          fontSize: "9px",

          letterSpacing:
            "0.11em",

          textTransform:
            "uppercase",

          color:
            "rgba(255,255,255,0.32)",
        }}
      >
        {label}
      </div>


      <div
        style={{
          fontSize: "11px",

          lineHeight: 1.6,

          color:
            "rgba(255,255,255,0.58)",
        }}
      >
        {children}
      </div>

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
          "10px 11px",

        borderRadius: "7px",

        background:
          "rgba(0,0,0,0.20)",

        border:
          "1px solid rgba(120,180,255,0.08)",

        fontFamily:
          "ui-monospace, SFMono-Regular, Consolas, monospace",

        fontSize: "10px",

        lineHeight: 1.6,

        color:
          "rgba(140,195,255,0.70)",

        overflowWrap:
          "anywhere",
      }}
    >
      {children}
    </div>

  );

}


function InfoCell({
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
          "9px 10px",

        borderRadius: "7px",

        background:
          "rgba(255,255,255,0.025)",

        border:
          "1px solid rgba(255,255,255,0.05)",
      }}
    >

      <div
        style={{
          fontSize: "8px",

          letterSpacing:
            "0.1em",

          textTransform:
            "uppercase",

          color:
            "rgba(255,255,255,0.3)",
        }}
      >
        {label}
      </div>


      <div
        style={{
          marginTop: "4px",

          fontSize: "10px",

          color:
            "rgba(255,255,255,0.62)",

          overflowWrap:
            "anywhere",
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

  const online =
    status === "ONLINE";


  return (

    <span
      title={status}
      style={{
        width: "6px",

        height: "6px",

        flexShrink: 0,

        borderRadius: "50%",

        display: "inline-block",

        background:
          online
            ? "rgba(100,220,160,0.9)"
            : "rgba(255,190,90,0.85)",

        boxShadow:
          online
            ? "0 0 7px rgba(100,220,160,0.3)"
            : "0 0 7px rgba(255,190,90,0.22)",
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
        flexShrink: 0,

        padding:
          "4px 8px",

        borderRadius:
          "999px",

        background:
          "rgba(255,255,255,0.05)",

        border:
          "1px solid rgba(255,255,255,0.07)",

        fontSize: "9px",

        letterSpacing:
          "0.06em",

        color:
          "rgba(255,255,255,0.52)",
      }}
    >
      {status}
    </span>

  );

}


function EmptyState({
  text,
}: {
  text: string;
}) {

  return (

    <div
      style={{
        minHeight: "180px",

        display: "flex",

        alignItems: "center",

        justifyContent: "center",

        color:
          "rgba(255,255,255,0.28)",

        fontSize: "11px",
      }}
    >
      {text}
    </div>

  );

}