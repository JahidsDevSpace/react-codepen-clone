import { useState } from "react";
import "codemirror/lib/codemirror.css";
import "codemirror/theme/material.css";
import "codemirror/mode/xml/xml";
import "codemirror/mode/css/css";
import "codemirror/mode/javascript/javascript";
import { Controlled as ControlledEditor } from "react-codemirror2";
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faCompressAlt, faExpandAlt} from '@fortawesome/free-solid-svg-icons'

const Editor = (props) => {
  const { language, displayName, value, onChange } = props;
  const [open, setOpen] = useState(true);

  function handleChange(editor, data, value) {
    onChange(value);
  }

  return (
    <div
      className={`group flex flex-col p-2 bg-[hsl(225,6%,25%)] overflow-hidden min-w-0 ${
        open
          ? "grow basis-0"
          : "w-28 grow-0 shrink-0 [&_.CodeMirror-scroll]:absolute! [&_.CodeMirror-scroll]:overflow-hidden!"
      }`}
    >
      <div className="flex justify-between items-center gap-2 py-2 pr-2 pl-4 text-white bg-[hsl(225,6%,13%)]  rounded-t-lg overflow-hidden">
        <span className="truncate text-xs sm:text-sm">{displayName}</span>
        <button
          type="button"
          className="cursor-pointer border mr-0.5 p-1 shrink-0 text-xs"
          onClick={() => setOpen((prevOpen) => !prevOpen)}
        >
          <FontAwesomeIcon icon={open ? faCompressAlt : faExpandAlt} />
        </button>
      </div>
      <ControlledEditor
        onBeforeChange={handleChange}
        value={value}
        className="grow flex-1 overflow-hidden rounded-b-lg"
        options={{
          lineWrapping: true,
          lineNumbers: true,
          lint: true,
          mode: language,
          theme: "material",
        }}
      />
    </div>
  );
};

export default Editor;
