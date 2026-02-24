import React, { useState } from "react";
// import SignatureCanvas from "react-signature-canvas";

type FormData = {
  basis: string;
  rate: string;
  s: string;
  d: string;
  t: string;
  exchange: string;
  rooms: { s: string; d: string; t: string };
  pax: string;
  adultChildren: string;
};

function RoomDetail() {
  const [formData, setFormData] = useState<FormData>({
    basis: "",
    rate: "",
    s: "",
    d: "",
    t: "",
    exchange: "",
    rooms: { s: "", d: "", t: "" },
    pax: "",
    adultChildren: "",
  });

  const [signature, setSignature] = useState<string | null>(null);
  // const sigCanvas = useRef<SignatureCanvas>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    field: keyof FormData
  ) => {
    setFormData({
      ...formData,
      [field]: e.target.value,
    });
  };

  const handleRoomsInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: keyof FormData["rooms"]
  ) => {
    setFormData({
      ...formData,
      rooms: {
        ...formData.rooms,
        [type]: e.target.value,
      },
    });
  };

  // const clearSignature = () => {
  //   if (sigCanvas.current) {
  //     sigCanvas.current.clear();
  //   }
  // };

  // const saveSignature = () => {
  //   if (sigCanvas.current) {
  //     setSignature(sigCanvas.current.toDataURL());
  //   }
  // };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prepare the payload
    const payload = {
      ...formData,
      signature, // Add signature data if available
    };

    try {
      const response = await fetch(
        "/skyheaven-0.1/skyheaven/submit",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log("Success:", result);
        setFormData({
          basis: "",
          rate: "",
          s: "",
          d: "",
          t: "",
          exchange: "",
          rooms: { s: "", d: "", t: "" },
          pax: "",
          adultChildren: "",
        });
        setSignature(null);
      } else {
        console.error("Error submitting form:", response.statusText);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 bg-white border border-blue-900 rounded-lg shadow-lg "
    >
      {/* Occupancy Table */}
      <div className="overflow-hidden border border-blue-900 rounded-lg">
        {/* Occupancy & Index */}
        <div className="grid grid-cols-2 text-xs text-center text-blue-900 bg-blue-100 border-b border-blue-900">
          <div className="p-2 font-semibold border-r border-blue-900">
            Occupancy
          </div>
          <div className="p-2 font-semibold">Index</div>
        </div>

        {/* Basis & Rate */}
        <div className="grid grid-cols-3 text-xs text-blue-900 border-b border-blue-900">
          <div className="p-2 font-semibold text-center border-r border-blue-900">
            Basis
          </div>
          <div className="col-span-2 p-2">
            <input
              type="text"
              value={formData.basis}
              onChange={(e) => handleInputChange(e, "basis")}
              className="w-full p-1 border-blue-900 rounded-md outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 text-xs text-blue-900 border-b border-blue-900">
          <div className="p-2 font-semibold text-center border-r border-blue-900">
            Rate
          </div>
          <div className="col-span-2 p-2">
            <input
              type="text"
              value={formData.rate}
              onChange={(e) => handleInputChange(e, "rate")}
              className="w-full p-1 border-blue-900 rounded-md outline-none"
            />
          </div>
        </div>

        {/* S, D, T inputs */}
        {["S", "D", "T"].map((label) => (
          <div
            className="grid grid-cols-3 text-xs text-blue-900 border-b border-blue-900"
            key={label}
          >
            <div className="p-2 font-semibold text-center border-r border-blue-900">
              {label}
            </div>
            <div className="col-span-2 p-2">
              <input
                type="text"
                value={formData[label.toLowerCase() as "s" | "d" | "t"]}
                onChange={(e) =>
                  handleInputChange(e, label.toLowerCase() as "s" | "d" | "t")
                }
                className="w-full p-1 border-blue-900 rounded-md outline-none"
              />
            </div>
          </div>
        ))}

        {/* Exchange */}
        <div className="grid grid-cols-2 text-xs text-blue-900 border-b border-blue-900">
          <div className="p-2 font-semibold text-center border-r border-blue-900">
            Exchange
          </div>
          <div className="p-2">
            <input
              type="text"
              value={formData.exchange}
              onChange={(e) => handleInputChange(e, "exchange")}
              className="w-full p-1 border-blue-900 rounded-md outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 text-xs text-blue-900 border-b border-blue-900">
          <div className="p-2 font-semibold text-center border-r border-blue-900">
            S
          </div>
          <div className="p-2 font-semibold text-center border-r border-blue-900">
            D
          </div>
          <div className="p-2 font-semibold text-center">T</div>
        </div>
        <div className="grid grid-cols-3 text-xs text-blue-900 border-b border-blue-900">
          <div className="p-2 border-r border-blue-900">
            <input
              type="text"
              value={formData.rooms.s}
              onChange={(e) => handleRoomsInputChange(e, "s")}
              className="w-full p-1 border-blue-900 rounded-md outline-none"
            />
          </div>
          <div className="p-2 border-r border-blue-900">
            <input
              type="text"
              value={formData.rooms.d}
              onChange={(e) => handleRoomsInputChange(e, "d")}
              className="w-full p-1 border-blue-900 rounded-md outline-none"
            />
          </div>
          <div className="p-2">
            <input
              type="text"
              value={formData.rooms.t}
              onChange={(e) => handleRoomsInputChange(e, "t")}
              className="w-full p-1 border-blue-900 rounded-md outline-none"
            />
          </div>
        </div>

        {/* Rooms */}
        <div className="grid grid-cols-4 text-xs text-blue-900 border-b border-blue-900">
          <div className="col-span-1 border-r border-blue-900"></div>
          <div className="col-span-2 p-2 font-semibold text-center bg-blue-100 border-r border-blue-900">
            ROOMS
          </div>
          <div className="col-span-1 "></div>
        </div>
        <div className="grid grid-cols-3 text-xs text-blue-900 border-b border-blue-900">
          <div className="p-2 font-semibold text-center border-r border-blue-900">
            S
          </div>
          <div className="p-2 font-semibold text-center border-r border-blue-900">
            D
          </div>
          <div className="p-2 font-semibold text-center">T</div>
        </div>
        <div className="grid grid-cols-3 text-xs text-blue-900 border-b border-blue-900">
          {["S", "D", "T"].map((label) => (
            <div className="p-2 border-l border-blue-900" key={label}>
              <textarea
                value={formData[label.toLowerCase() as "s" | "d" | "t"]}
                onChange={(e) =>
                  handleInputChange(e, label.toLowerCase() as "s" | "d" | "t")
                }
                className="w-full p-1 border-blue-900 rounded-md outline-none resize-none"
                rows={4} // You can adjust the number of rows as per your needs
                placeholder={`Enter details for ${label}`}
              />
            </div>
          ))}
        </div>

        {/* Pax & Adult/Children */}
        <div className="grid grid-cols-3 text-xs text-blue-900 border-b border-blue-900">
          <div className="p-2 border-r border-blue-900">
            <input
              type="text"
              value={formData.pax}
              onChange={(e) => handleInputChange(e, "pax")}
              className="w-full p-1 border-blue-900 rounded-md outline-none"
              placeholder="Pax"
            />
          </div>
          <div className="p-2 border-r border-blue-900">
            <input
              type="text"
              value={formData.adultChildren}
              onChange={(e) => handleInputChange(e, "adultChildren")}
              className="w-full p-1 border-blue-900 rounded-md outline-none"
              placeholder="Adult/Children"
            />
          </div>
        </div>
      </div>

      {/* Signature Canvas */}
      {/* <div className="mt-4">
        <h4 className="font-semibold text-blue-900">Signature:</h4>
        <SignatureCanvas
          ref={sigCanvas}
          penColor="black"
          canvasProps={{
            width: 400,
            height: 200,
            className: "border border-blue-900 rounded-md",
          }}
        /> */}
      {/* <button type="button" onClick={saveSignature} className="px-4 py-2 mt-2 text-white bg-blue-900 rounded hover:bg-blue-700">
          Save Signature
        </button>
        <button type="button" onClick={clearSignature} className="px-4 py-2 mt-2 ml-2 text-white bg-red-600 rounded hover:bg-red-500">
          Clear Signature
        </button> */}
      {/* </div> */}

      <div className="flex justify-center mt-4">
        <button
          type="submit"
          className="px-4 py-2 text-white transition duration-300 bg-blue-900 rounded-md hover:bg-blue-800"
        >
          Next
        </button>
      </div>
    </form>
  );
}

export default RoomDetail;
