"use client";

type Props = {
  loading: boolean;
  error: string;
  materialsCount: number;

  idText: string;
  materiali: string;
  njesia: string;
  sasiaText: string;
  cmimiText: string;
  shumaValue: string;

  imageSrc: string;

  onIdTextChange: (v: string) => void;
  onIdCommit: () => void;

  onSasiaChange: (v: string) => void;
  onCmimiChange: (v: string) => void;

  onPrint: () => void;
  onAdd: () => void;
  onDeleteSelected: () => void;
  onDeleteAll: () => void;
};

export default function MaterialForm(props: Props) {
  return (
    <div className="flex flex-col flex-1">
      {/* tables area */}
      <div className="mt-1 h-[200px] flex shrink-0">
        {/* left half */}
        <div className="w-1/2 h-full">
          <div className="h-full border-collapse flex flex-col">
            <Row label="ID">
              <input
                value={props.idText}
                onChange={(e) => props.onIdTextChange(e.target.value)}
                onBlur={props.onIdCommit}
                onKeyDown={(e) => {
                  if (e.key === "Enter") props.onIdCommit();
                }}
                className="w-full h-full text-center text-[clamp(16px,2vw,27px)] border border-black bg-white"
                placeholder={props.loading ? "Loading..." : props.materialsCount ? "10 or Armature 8" : "No materials"}
              />
            </Row>

            <Row label="MATERIALI">
              <input
                value={props.materiali}
                readOnly
                className="w-full h-full text-center text-[clamp(16px,2vw,27px)] border border-black bg-gray-100"
              />
            </Row>

            <Row label="NJESIA">
              <input
                value={props.njesia}
                readOnly
                className="w-full h-full text-center text-[clamp(16px,2vw,27px)] border border-black bg-gray-100"
              />
            </Row>
          </div>
        </div>

        {/* right half */}
        <div className="w-1/2 h-full">
          <div className="h-full border-collapse flex flex-col">
            <Row label="SASIA" right>
              <input
                type="number"
                value={props.sasiaText}
                onChange={(e) => props.onSasiaChange(e.target.value)}
                className="w-full h-full text-center text-[clamp(16px,2vw,27px)] border border-black border-l-0 bg-white"
              />
            </Row>

            <Row label="CMIMI" right>
              <input
                type="number"
                value={props.cmimiText}
                onChange={(e) => props.onCmimiChange(e.target.value)}
                className="w-full h-full text-center text-[clamp(16px,2vw,27px)] border border-black border-l-0 bg-white"
              />
            </Row>

            <Row label="SHUMA" right>
              <input
                value={props.shumaValue}
                readOnly
                className="w-full h-full text-center text-[clamp(16px,2vw,27px)] border border-black border-l-0 bg-gray-100"
              />
            </Row>
          </div>
        </div>
      </div>

      {/* Image */}
      <div className="w-[60%] flex-1 min-h-0 border border-black mx-auto mt-5 flex items-center justify-center bg-white">
        {props.imageSrc ? (
          <img src={props.imageSrc} alt="material" className="w-full h-full object-contain" />
        ) : (
          <span className="text-sm text-gray-500">No image</span>
        )}
      </div>

      {/* Buttons */}
      <div className="h-[118px] flex items-center justify-around shrink-0">
        <button
          onClick={props.onPrint}
          className="w-[22%] h-[55%] border border-black bg-white text-[clamp(14px,1.6vw,23px)]"
        >
          PRINT
        </button>
        <button
          onClick={props.onAdd}
          className="w-[22%] h-[55%] border border-black bg-white text-[clamp(14px,1.6vw,23px)]"
        >
          ADD
        </button>
        <button
          onClick={props.onDeleteSelected}
          className="w-[22%] h-[55%] border border-black bg-white text-[clamp(14px,1.6vw,23px)]"
        >
          DELETE
        </button>
        <button
          onClick={props.onDeleteAll}
          className="w-[22%] h-[55%] border border-black bg-white text-[clamp(14px,1.6vw,23px)]"
        >
          DELETE ALL
        </button>
      </div>

      {/* error */}
      <div className="px-3 pb-3">
        {props.error ? (
          <div className="text-sm text-red-700 bg-red-100 border border-red-300 p-2">
            {props.error}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Row(props: { label: string; right?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-1">
      <div
        className={[
          "w-1/2 border border-black flex items-center justify-start px-2",
          props.right ? "border-l-0" : "",
        ].join(" ")}
        style={{ fontSize: "clamp(18px, 2.2vw, 30px)" }}
      >
        {props.label}
      </div>
      <div className={["w-1/2", props.right ? "" : ""].join(" ")}>
        {props.children}
      </div>
    </div>
  );
}