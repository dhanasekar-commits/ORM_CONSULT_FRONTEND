import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Pencil,
  Mail,
  LayoutGrid,
  Palette,
  Settings as SettingsIcon,
  Puzzle,
  Type,
  AlignLeft,
  User,
  Hash,
  Calendar,
  Clock,
  ChevronDown,
  CircleDot,
  CheckSquare,
  ListChecks,
  Upload,
  Image as ImageIcon,
  EyeOff,
  Link2,
  Phone as PhoneIcon,
  Mail as MailIcon,
  MoreVertical,
  Copy,
  Trash2,
  Plus,
  GripVertical,
  ChevronRight,
  CloudCheck,
  Monitor,
  Tablet,
  Smartphone,
  X,
} from "lucide-react";
import { contactFormApi } from "../api/contactForm.js";

const FIELD_TYPE_META = {
  short_text: { label: "Short Text", icon: Type, color: "#16a34a" },
  long_text: { label: "Long Text", icon: AlignLeft, color: "#16a34a" },
  name: { label: "Name", icon: User, color: "#16a34a" },
  email: { label: "Email", icon: MailIcon, color: "#16a34a" },
  phone: { label: "Phone", icon: PhoneIcon, color: "#16a34a" },
  number: { label: "Number", icon: Hash, color: "#16a34a" },
  date: { label: "Date", icon: Calendar, color: "#7c3aed" },
  time: { label: "Time", icon: Clock, color: "#7c3aed" },
  dropdown: { label: "Dropdown", icon: ChevronDown, color: "#7c3aed" },
  radio: { label: "Radio", icon: CircleDot, color: "#7c3aed" },
  checkbox: { label: "Checkbox", icon: CheckSquare, color: "#7c3aed" },
  multiple_checkbox: { label: "Multiple Checkbox", icon: ListChecks, color: "#7c3aed" },
  file_upload: { label: "File Upload", icon: Upload, color: "#7c3aed" },
  image_selection: { label: "Image Selection", icon: ImageIcon, color: "#7c3aed" },
  hidden: { label: "Hidden Field", icon: EyeOff, color: "#6b7280" },
  url: { label: "URL", icon: Link2, color: "#16a34a" },
};

const OPTION_BASED_TYPES = new Set(["dropdown", "radio", "checkbox", "multiple_checkbox", "image_selection"]);
const DEVICE_FRAME_WIDTH = { desktop: "100%", tablet: "768px", mobile: "375px" };

function slugify(label, existingNames) {
  let base = (label || "field").toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "field";
  let candidate = base;
  let i = 2;
  while (existingNames.has(candidate)) {
    candidate = `${base}_${i}`;
    i++;
  }
  return candidate;
}

function defaultFieldFor(type, existingNames) {
  const meta = FIELD_TYPE_META[type];
  const label = meta.label;
  const field = {
    field_type: type,
    field_name: slugify(label, existingNames),
    label,
    placeholder: "",
    description: "",
    required: false,
    default_value: "",
    width: "half",
    options_json: OPTION_BASED_TYPES.has(type) ? [{ label: "Option 1", value: "option_1" }] : null,
    validation_json: type === "file_upload" ? { allowedFileTypes: ["pdf", "jpg", "png"], maxFileSizeMb: 5 } : null,
    error_message: "",
  };
  if (type === "long_text") field.width = "full";
  return field;
}

function ContactFormEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [widget, setWidget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState("build"); // build | email | layout | appearance | settings | integrations
  const [expandedFieldIdx, setExpandedFieldIdx] = useState(null);
  const [openMenuIdx, setOpenMenuIdx] = useState(null);
  const [showFieldPicker, setShowFieldPicker] = useState(false);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const dragIndexRef = useRef(null);

  useEffect(() => {
    loadWidget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadWidget() {
    setLoading(true);
    try {
      const data = await contactFormApi.get(id);
      setWidget(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not load widget. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  async function updateWidgetState(updatedFields) {
    const optimistic = { ...widget, ...updatedFields };
    setWidget(optimistic);
    try {
      const saved = await contactFormApi.update(id, updatedFields);
      setWidget(saved);
    } catch (err) {
      console.error("Auto-save error", err);
      alert("Failed to save: " + (err.response?.data?.detail || err.message));
    }
  }

  function updateGroup(groupName, fields) {
    const merged = { ...(widget[groupName] || {}), ...fields };
    setWidget((prev) => ({ ...prev, [groupName]: merged }));
    contactFormApi
      .update(id, { [groupName]: fields })
      .then((saved) => setWidget(saved))
      .catch((err) => {
        console.error("Auto-save error", err);
        alert("Failed to save: " + (err.response?.data?.detail || err.message));
      });
  }

  function persistFields(newFields) {
    setWidget((prev) => ({ ...prev, fields: newFields }));
    contactFormApi
      .update(id, { fields: newFields.map(({ id: _fid, sort_order: _so, ...rest }) => rest) })
      .then((saved) => setWidget(saved))
      .catch((err) => {
        console.error("Auto-save error", err);
        alert("Failed to save: " + (err.response?.data?.detail || err.message));
      });
  }

  function handleAddField(type) {
    const existingNames = new Set((widget.fields || []).map((f) => f.field_name));
    const newField = defaultFieldFor(type, existingNames);
    const newFields = [...(widget.fields || []), newField];
    persistFields(newFields);
    setShowFieldPicker(false);
    setExpandedFieldIdx(newFields.length - 1);
  }

  function handleUpdateField(index, patch) {
    const newFields = [...widget.fields];
    newFields[index] = { ...newFields[index], ...patch };
    persistFields(newFields);
  }

  function handleDuplicateField(index) {
    const existingNames = new Set((widget.fields || []).map((f) => f.field_name));
    const original = widget.fields[index];
    const copy = { ...original, field_name: slugify(original.label + "_copy", existingNames) };
    const newFields = [...widget.fields];
    newFields.splice(index + 1, 0, copy);
    persistFields(newFields);
    setOpenMenuIdx(null);
  }

  function handleDeleteField(index) {
    const newFields = widget.fields.filter((_, i) => i !== index);
    persistFields(newFields);
    setOpenMenuIdx(null);
    if (expandedFieldIdx === index) setExpandedFieldIdx(null);
  }

  function handleMoveField(index, direction) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= widget.fields.length) return;
    const newFields = [...widget.fields];
    [newFields[index], newFields[newIndex]] = [newFields[newIndex], newFields[index]];
    persistFields(newFields);
    setOpenMenuIdx(null);
  }

  function handleDragStart(index) {
    dragIndexRef.current = index;
  }
  function handleDragOver(e) {
    e.preventDefault();
  }
  function handleDrop(index) {
    const from = dragIndexRef.current;
    if (from === null || from === index) return;
    const newFields = [...widget.fields];
    const [moved] = newFields.splice(from, 1);
    newFields.splice(index, 0, moved);
    persistFields(newFields);
    dragIndexRef.current = null;
  }

  function handleOptionChange(fieldIndex, optIndex, patch) {
    const field = widget.fields[fieldIndex];
    const options = [...(field.options_json || [])];
    options[optIndex] = { ...options[optIndex], ...patch };
    handleUpdateField(fieldIndex, { options_json: options });
  }
  function handleAddOption(fieldIndex) {
    const field = widget.fields[fieldIndex];
    const options = [...(field.options_json || [])];
    const n = options.length + 1;
    options.push({ label: `Option ${n}`, value: `option_${n}` });
    handleUpdateField(fieldIndex, { options_json: options });
  }
  function handleDeleteOption(fieldIndex, optIndex) {
    const field = widget.fields[fieldIndex];
    const options = (field.options_json || []).filter((_, i) => i !== optIndex);
    handleUpdateField(fieldIndex, { options_json: options });
  }

  async function handlePublishToggle() {
    setSaving(true);
    try {
      const res = await contactFormApi.publish(id);
      setWidget(res);
    } catch (err) {
      alert("Failed to change status: " + (err.response?.data?.detail || err.message));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1E1E1E] text-white">
        <p className="text-sm">Loading Contact Form Editor...</p>
      </div>
    );
  }

  if (!widget) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#1E1E1E] text-white p-6">
        <p className="text-sm text-red-400">{error || "Widget not found"}</p>
        <button onClick={() => navigate("/dashboard/widgets/contact-form")} className="mt-4 rounded-lg bg-gray-700 px-4 py-2 text-xs font-semibold text-white">
          Back to Widgets
        </button>
      </div>
    );
  }

  const fields = widget.fields || [];
  const header = widget.header || {};
  const footer = widget.footer || {};
  const email = widget.email || {};
  const layout = widget.layout || {};
  const appearance = widget.appearance || {};
  const settings = widget.settings || {};
  const integrations = widget.integrations || {};
  const button = appearance.button || {};

  const previewColumns =
    previewDevice === "mobile"
      ? (layout.responsive?.mobile?.columns ?? 1)
      : previewDevice === "tablet"
      ? (layout.responsive?.tablet?.columns ?? layout.columns ?? 2)
      : (layout.responsive?.desktop?.columns ?? layout.columns ?? 2);

  return (
    <div className="flex h-screen flex-col bg-[#121212] text-gray-200 font-sans overflow-hidden">
      {/* TOP HEADER */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-800 bg-[#1E1E1E] px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-red-500/10 text-red-500">
            <ClipboardListIconFallback />
          </div>
          <span className="text-sm font-semibold text-white">{widget.name}</span>
          <span title="Saved" className="text-gray-400">
            <CloudCheck size={16} />
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePublishToggle}
            disabled={saving}
            className="rounded-lg bg-emerald-500 px-5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 transition-all disabled:opacity-50"
          >
            {saving ? "..." : widget.status === "published" ? "Published" : "Publish"}
          </button>
          <button
            onClick={() => navigate("/dashboard/widgets/contact-form")}
            className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-1.5 text-xs font-semibold text-gray-300 hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* FAR LEFT NAVIGATION BAR */}
        <aside className="w-20 shrink-0 border-r border-gray-800 bg-[#1A1A1A] flex flex-col items-center py-4 gap-5">
          {[
            { key: "build", label: "Build Form", Icon: Pencil },
            { key: "email", label: "Email", Icon: Mail },
            { key: "layout", label: "Layout", Icon: LayoutGrid },
            { key: "appearance", label: "Appearance", Icon: Palette },
            { key: "settings", label: "Settings", Icon: SettingsIcon },
            { key: "integrations", label: "Integrations", Icon: Puzzle },
          ].map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex flex-col items-center gap-1 text-[9.5px] font-medium transition-colors ${
                activeTab === key ? "text-white" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              <div className={`rounded-xl p-2.5 ${activeTab === key ? "bg-gray-800 text-white" : "hover:bg-gray-800/50"}`}>
                <Icon size={17} />
              </div>
              {label}
            </button>
          ))}
        </aside>

        {/* LEFT CONFIGURATION PANEL */}
        <div className="w-96 shrink-0 border-r border-gray-800 bg-[#252525] p-5 overflow-y-auto">
          {/* ============ BUILD FORM TAB ============ */}
          {activeTab === "build" && (
            <div>
              <h2 className="text-center text-sm font-semibold text-white mb-3">Build Form</h2>
              <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500">Fields</p>

              <div className="space-y-1.5">
                {fields.map((field, index) => {
                  const meta = FIELD_TYPE_META[field.field_type] || FIELD_TYPE_META.short_text;
                  const Icon = meta.icon;
                  return (
                    <div
                      key={index}
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={handleDragOver}
                      onDrop={() => handleDrop(index)}
                      className="rounded-lg border border-gray-700/50 bg-[#2E2E2E] overflow-hidden"
                    >
                      <div className="flex items-center gap-2 p-2.5">
                        <GripVertical size={14} className="cursor-grab text-gray-500" />
                        <span className="flex h-6 w-6 items-center justify-center rounded" style={{ backgroundColor: meta.color }}>
                          <Icon size={13} className="text-white" />
                        </span>
                        <button onClick={() => setExpandedFieldIdx(expandedFieldIdx === index ? null : index)} className="flex-1 text-left text-xs font-medium text-white truncate">
                          {field.label}
                          {field.required && <span className="text-red-400"> *</span>}
                        </button>
                        <div className="relative">
                          <button onClick={() => setOpenMenuIdx(openMenuIdx === index ? null : index)} className="rounded p-1 text-gray-400 hover:bg-gray-700 hover:text-white">
                            <MoreVertical size={14} />
                          </button>
                          {openMenuIdx === index && (
                            <div className="absolute right-0 top-7 z-20 w-36 rounded-lg border border-gray-700 bg-[#1E1E1E] py-1 shadow-lg text-xs">
                              <button onClick={() => { setExpandedFieldIdx(index); setOpenMenuIdx(null); }} className="flex w-full items-center gap-2 px-3 py-1.5 text-gray-200 hover:bg-gray-800">
                                Edit
                              </button>
                              <button onClick={() => handleDuplicateField(index)} className="flex w-full items-center gap-2 px-3 py-1.5 text-gray-200 hover:bg-gray-800">
                                <Copy size={12} /> Duplicate
                              </button>
                              <button onClick={() => handleMoveField(index, -1)} className="flex w-full items-center gap-2 px-3 py-1.5 text-gray-200 hover:bg-gray-800">
                                Move Up
                              </button>
                              <button onClick={() => handleMoveField(index, 1)} className="flex w-full items-center gap-2 px-3 py-1.5 text-gray-200 hover:bg-gray-800">
                                Move Down
                              </button>
                              <button onClick={() => handleDeleteField(index)} className="flex w-full items-center gap-2 px-3 py-1.5 text-red-400 hover:bg-red-900/30">
                                <Trash2 size={12} /> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {expandedFieldIdx === index && (
                        <div className="border-t border-gray-700/50 p-3 space-y-2.5 bg-[#282828]">
                          <TextField label="Label" value={field.label} onChange={(v) => handleUpdateField(index, { label: v })} />
                          <TextField label="Field Name" value={field.field_name} onChange={(v) => handleUpdateField(index, { field_name: v })} />
                          {field.field_type !== "hidden" && (
                            <>
                              <TextField label="Placeholder" value={field.placeholder} onChange={(v) => handleUpdateField(index, { placeholder: v })} />
                              <TextField label="Description" value={field.description} onChange={(v) => handleUpdateField(index, { description: v })} />
                            </>
                          )}
                          <TextField label="Default Value" value={field.default_value} onChange={(v) => handleUpdateField(index, { default_value: v })} />
                          <TextField label="Error Message" value={field.error_message} onChange={(v) => handleUpdateField(index, { error_message: v })} placeholder="Shown when validation fails" />

                          <div className="grid grid-cols-2 gap-2">
                            <label className="flex items-center justify-between rounded bg-[#1E1E1E] px-2.5 py-1.5 text-[11px] text-gray-300">
                              Required
                              <input type="checkbox" checked={!!field.required} onChange={(e) => handleUpdateField(index, { required: e.target.checked })} />
                            </label>
                            <div>
                              <select
                                value={field.width}
                                onChange={(e) => handleUpdateField(index, { width: e.target.value })}
                                className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1.5 text-[11px] text-white"
                              >
                                <option value="half">Half Width</option>
                                <option value="full">Full Width</option>
                              </select>
                            </div>
                          </div>

                          {OPTION_BASED_TYPES.has(field.field_type) && (
                            <div>
                              <label className="mb-1 block text-[11px] text-gray-400">Options</label>
                              <div className="space-y-1.5">
                                {(field.options_json || []).map((opt, optIdx) => (
                                  <div key={optIdx} className="flex items-center gap-1.5">
                                    <input
                                      type="text"
                                      value={opt.label}
                                      onChange={(e) => handleOptionChange(index, optIdx, { label: e.target.value, value: e.target.value.toLowerCase().replace(/\s+/g, "_") })}
                                      className="flex-1 rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1 text-[11px] text-white"
                                    />
                                    <button onClick={() => handleDeleteOption(index, optIdx)} className="text-gray-500 hover:text-red-400">
                                      <X size={12} />
                                    </button>
                                  </div>
                                ))}
                                <button onClick={() => handleAddOption(index)} className="text-[11px] font-medium text-blue-400 hover:text-blue-300">
                                  + Add Option
                                </button>
                              </div>
                            </div>
                          )}

                          {field.field_type === "file_upload" && (
                            <div className="grid grid-cols-2 gap-2">
                              <TextField
                                label="Allowed Types"
                                value={(field.validation_json?.allowedFileTypes || []).join(", ")}
                                onChange={(v) =>
                                  handleUpdateField(index, {
                                    validation_json: { ...(field.validation_json || {}), allowedFileTypes: v.split(",").map((s) => s.trim()).filter(Boolean) },
                                  })
                                }
                                placeholder="pdf, jpg, png"
                              />
                              <div>
                                <label className="mb-1 block text-[11px] text-gray-400">Max Size (MB)</label>
                                <input
                                  type="number"
                                  value={field.validation_json?.maxFileSizeMb ?? 5}
                                  onChange={(e) =>
                                    handleUpdateField(index, { validation_json: { ...(field.validation_json || {}), maxFileSizeMb: Number(e.target.value) } })
                                  }
                                  className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1.5 text-[11px] text-white"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="relative mt-2">
                <button
                  onClick={() => setShowFieldPicker(!showFieldPicker)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-600 py-2.5 text-xs font-semibold text-blue-400 hover:border-blue-500"
                >
                  <Plus size={14} /> Add Field
                </button>
                {showFieldPicker && (
                  <div className="absolute z-20 mt-1 grid w-full grid-cols-2 gap-1 rounded-lg border border-gray-700 bg-[#1E1E1E] p-2 shadow-xl max-h-72 overflow-y-auto">
                    {Object.entries(FIELD_TYPE_META).map(([type, meta]) => {
                      const Icon = meta.icon;
                      return (
                        <button
                          key={type}
                          onClick={() => handleAddField(type)}
                          className="flex items-center gap-1.5 rounded p-2 text-left text-[11px] text-gray-200 hover:bg-gray-800"
                        >
                          <Icon size={13} style={{ color: meta.color }} /> {meta.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2">
                <Section title="Header" isOpen={expandedFieldIdx === "header"} onToggle={() => setExpandedFieldIdx(expandedFieldIdx === "header" ? null : "header")}>
                  <label className="mb-2 flex items-center justify-between text-xs text-gray-300">
                    Show Header
                    <input type="checkbox" checked={!!header.enabled} onChange={(e) => updateGroup("header", { enabled: e.target.checked })} />
                  </label>
                  <TextField label="Title" value={header.title} onChange={(v) => updateGroup("header", { title: v })} />
                  <TextField label="Description" value={header.description} onChange={(v) => updateGroup("header", { description: v })} />
                </Section>
                <Section title="Footer" isOpen={expandedFieldIdx === "footer"} onToggle={() => setExpandedFieldIdx(expandedFieldIdx === "footer" ? null : "footer")}>
                  <label className="mb-2 flex items-center justify-between text-xs text-gray-300">
                    Show Footer
                    <input type="checkbox" checked={!!footer.enabled} onChange={(e) => updateGroup("footer", { enabled: e.target.checked })} />
                  </label>
                  <TextField label="Footer Text" value={footer.text} onChange={(v) => updateGroup("footer", { text: v })} />
                </Section>
              </div>
            </div>
          )}

          {/* ============ EMAIL TAB ============ */}
          {activeTab === "email" && (
            <div className="space-y-3">
              <h2 className="text-center text-sm font-semibold text-white mb-2">Email</h2>
              <label className="flex items-center justify-between rounded-lg bg-[#2E2E2E] border border-gray-700/50 px-3 py-2.5 text-xs text-gray-200">
                Send Notification When Submitted
                <input type="checkbox" checked={email.sendNotification !== false} onChange={(e) => updateGroup("email", { sendNotification: e.target.checked })} />
              </label>
              <TextField label="Recipient Email" value={email.recipientEmail} onChange={(v) => updateGroup("email", { recipientEmail: v })} placeholder="you@yourbusiness.com" />
              <TextField label="From Name" value={email.fromName} onChange={(v) => updateGroup("email", { fromName: v })} />
              <TextField label="Reply-To Email" value={email.replyToEmail} onChange={(v) => updateGroup("email", { replyToEmail: v })} />
              <TextField label="Subject" value={email.subject} onChange={(v) => updateGroup("email", { subject: v })} />
              <TextAreaField label="Body" value={email.body} onChange={(v) => updateGroup("email", { body: v })} rows={4} />
              <p className="text-[11px] text-gray-500">
                Use {"{{field_name}}"} to insert a submitted value, e.g. {"{{name}}"}, {"{{email}}"}, {"{{message}}"}.
              </p>

              <div className="pt-2 border-t border-gray-700/50">
                <label className="flex items-center justify-between rounded-lg bg-[#2E2E2E] border border-gray-700/50 px-3 py-2.5 text-xs text-gray-200 mb-2.5">
                  Send Confirmation Email to Visitor
                  <input type="checkbox" checked={!!email.confirmationEnabled} onChange={(e) => updateGroup("email", { confirmationEnabled: e.target.checked })} />
                </label>
                {email.confirmationEnabled && (
                  <>
                    <TextField label="Confirmation Subject" value={email.confirmationSubject} onChange={(v) => updateGroup("email", { confirmationSubject: v })} />
                    <TextAreaField label="Confirmation Body" value={email.confirmationBody} onChange={(v) => updateGroup("email", { confirmationBody: v })} rows={3} />
                  </>
                )}
              </div>
            </div>
          )}

          {/* ============ LAYOUT TAB ============ */}
          {activeTab === "layout" && (
            <div className="space-y-4">
              <h2 className="text-center text-sm font-semibold text-white mb-2">Layout</h2>
              <NumberField label="Form Width (px)" value={layout.formWidth ?? 640} onChange={(v) => updateGroup("layout", { formWidth: v })} />
              <SegmentedField label="Container Width" value={layout.containerWidth || "contained"} options={[{ value: "contained", label: "Contained" }, { value: "full", label: "Full" }]} onChange={(v) => updateGroup("layout", { containerWidth: v })} />
              <SegmentedField label="Alignment" value={layout.alignment || "center"} options={[{ value: "left", label: "Left" }, { value: "center", label: "Center" }, { value: "right", label: "Right" }]} onChange={(v) => updateGroup("layout", { alignment: v })} />
              <SegmentedField label="Label Position" value={layout.labelPosition || "above"} options={[{ value: "above", label: "Above" }, { value: "left", label: "Left" }, { value: "hidden", label: "Hidden" }]} onChange={(v) => updateGroup("layout", { labelPosition: v })} />

              <div className="grid grid-cols-2 gap-2">
                <NumberField label="Row Gap" value={layout.rowGap ?? 20} onChange={(v) => updateGroup("layout", { rowGap: v })} />
                <NumberField label="Column Gap" value={layout.columnGap ?? 20} onChange={(v) => updateGroup("layout", { columnGap: v })} />
                <NumberField label="Padding" value={layout.padding ?? 32} onChange={(v) => updateGroup("layout", { padding: v })} />
                <NumberField label="Field Spacing" value={layout.fieldSpacing ?? 16} onChange={(v) => updateGroup("layout", { fieldSpacing: v })} />
              </div>

              <div className="pt-2 border-t border-gray-700/50">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">Columns per device</p>
                {["desktop", "tablet", "mobile"].map((device) => (
                  <div key={device} className="mb-2 flex items-center justify-between">
                    <span className="text-xs capitalize text-gray-300">{device}</span>
                    <SegmentedField
                      value={String(layout.responsive?.[device]?.columns ?? (device === "mobile" ? 1 : 2))}
                      options={[{ value: "1", label: "1 col" }, { value: "2", label: "2 col" }]}
                      onChange={(v) => updateGroup("layout", { responsive: { [device]: { columns: Number(v) } } })}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ APPEARANCE TAB ============ */}
          {activeTab === "appearance" && (
            <div className="space-y-4">
              <h2 className="text-center text-sm font-semibold text-white mb-2">Appearance</h2>
              <SegmentedField label="Theme" value={appearance.theme || "light"} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "custom", label: "Custom" }]} onChange={(v) => updateGroup("appearance", { theme: v })} />

              <div className="grid grid-cols-2 gap-2">
                <ColorField label="Form Background" value={appearance.formBackground} onChange={(v) => updateGroup("appearance", { formBackground: v })} />
                <ColorField label="Field Background" value={appearance.fieldBackground} onChange={(v) => updateGroup("appearance", { fieldBackground: v })} />
                <ColorField label="Field Border" value={appearance.fieldBorderColor} onChange={(v) => updateGroup("appearance", { fieldBorderColor: v })} />
                <ColorField label="Field Text" value={appearance.fieldTextColor} onChange={(v) => updateGroup("appearance", { fieldTextColor: v })} />
                <ColorField label="Placeholder" value={appearance.placeholderColor} onChange={(v) => updateGroup("appearance", { placeholderColor: v })} />
                <ColorField label="Label" value={appearance.labelColor} onChange={(v) => updateGroup("appearance", { labelColor: v })} />
                <ColorField label="Description" value={appearance.descriptionColor} onChange={(v) => updateGroup("appearance", { descriptionColor: v })} />
                <ColorField label="Focus Border" value={appearance.focusBorderColor} onChange={(v) => updateGroup("appearance", { focusBorderColor: v })} />
              </div>

              <SliderField label="Field Border Width" value={appearance.fieldBorderWidth ?? 1} min={0} max={4} onChange={(v) => updateGroup("appearance", { fieldBorderWidth: v })} />
              <SliderField label="Field Radius" value={appearance.fieldRadius ?? 8} min={0} max={24} onChange={(v) => updateGroup("appearance", { fieldRadius: v })} />

              <div className="pt-2 border-t border-gray-700/50">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">Typography</p>
                <div className="grid grid-cols-2 gap-2">
                  <TextField label="Font Family" value={appearance.fontFamily} onChange={(v) => updateGroup("appearance", { fontFamily: v })} />
                  <NumberField label="Font Size" value={appearance.fontSize ?? 14} onChange={(v) => updateGroup("appearance", { fontSize: v })} />
                </div>
              </div>

              <div className="pt-2 border-t border-gray-700/50">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">Submit Button</p>
                <TextField label="Button Text" value={button.text} onChange={(v) => updateGroup("appearance", { button: { text: v } })} />
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <ColorField label="Background" value={button.backgroundColor} onChange={(v) => updateGroup("appearance", { button: { backgroundColor: v } })} />
                  <ColorField label="Text" value={button.textColor} onChange={(v) => updateGroup("appearance", { button: { textColor: v } })} />
                  <ColorField label="Hover BG" value={button.hoverBackgroundColor} onChange={(v) => updateGroup("appearance", { button: { hoverBackgroundColor: v } })} />
                  <ColorField label="Hover Text" value={button.hoverTextColor} onChange={(v) => updateGroup("appearance", { button: { hoverTextColor: v } })} />
                </div>
                <div className="mt-2">
                  <SegmentedField label="Alignment" value={button.alignment || "left"} options={[{ value: "left", label: "Left" }, { value: "center", label: "Center" }, { value: "right", label: "Right" }]} onChange={(v) => updateGroup("appearance", { button: { alignment: v } })} />
                </div>
                <div className="mt-2">
                  <SegmentedField label="Width" value={button.width || "auto"} options={[{ value: "auto", label: "Auto" }, { value: "full", label: "Full" }]} onChange={(v) => updateGroup("appearance", { button: { width: v } })} />
                </div>
                <SliderField label="Border Radius" value={button.radius ?? 8} min={0} max={24} onChange={(v) => updateGroup("appearance", { button: { radius: v } })} />
              </div>

              <div className="pt-2 border-t border-gray-700/50">
                <label className="mb-1.5 block text-xs text-gray-400">Custom CSS</label>
                <textarea
                  rows={5}
                  defaultValue={appearance.customCss || ""}
                  onBlur={(e) => updateGroup("appearance", { customCss: e.target.value })}
                  className="w-full resize-none rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 font-mono text-xs text-white"
                  placeholder=".cf-input { }"
                />
              </div>
            </div>
          )}

          {/* ============ SETTINGS TAB ============ */}
          {activeTab === "settings" && (
            <div className="space-y-4">
              <h2 className="text-center text-sm font-semibold text-white mb-2">Settings</h2>
              <SegmentedField label="Success Behavior" value={settings.successBehavior || "message"} options={[{ value: "message", label: "Show Message" }, { value: "redirect", label: "Redirect" }]} onChange={(v) => updateGroup("settings", { successBehavior: v })} />

              {settings.successBehavior === "redirect" ? (
                <TextField label="Redirect URL" value={settings.redirectUrl} onChange={(v) => updateGroup("settings", { redirectUrl: v })} placeholder="https://yoursite.com/thank-you" />
              ) : (
                <>
                  <TextField label="Success Title" value={settings.successTitle} onChange={(v) => updateGroup("settings", { successTitle: v })} />
                  <TextAreaField label="Success Message" value={settings.successMessage} onChange={(v) => updateGroup("settings", { successMessage: v })} rows={2} />
                </>
              )}

              <div className="pt-2 border-t border-gray-700/50 space-y-2">
                <ToggleRow label="Enable reCAPTCHA" checked={!!settings.recaptchaEnabled} onChange={(v) => updateGroup("settings", { recaptchaEnabled: v })} disabledNote={!settings.recaptchaEnabled ? null : "Requires a reCAPTCHA key in backend config."} />
                <ToggleRow label="Reset Form After Submit" checked={settings.resetAfterSubmit !== false} onChange={(v) => updateGroup("settings", { resetAfterSubmit: v })} />
                <ToggleRow label="Show Validation Messages" checked={settings.showValidationMessages !== false} onChange={(v) => updateGroup("settings", { showValidationMessages: v })} />
                <ToggleRow label="Disable Submit While Sending" checked={settings.disableSubmitWhileSending !== false} onChange={(v) => updateGroup("settings", { disableSubmitWhileSending: v })} />
              </div>

              <TextField label="ARIA Label" value={settings.ariaLabel} onChange={(v) => updateGroup("settings", { ariaLabel: v })} />
            </div>
          )}

          {/* ============ INTEGRATIONS TAB ============ */}
          {activeTab === "integrations" && (
            <div className="space-y-3">
              <h2 className="text-center text-sm font-semibold text-white mb-2">Integrations</h2>

              <div className="rounded-lg border border-gray-700/50 bg-[#2E2E2E] p-3">
                <label className="flex items-center justify-between text-xs font-semibold text-white">
                  Webhook
                  <input type="checkbox" checked={!!integrations.webhookEnabled} onChange={(e) => updateGroup("integrations", { webhookEnabled: e.target.checked })} />
                </label>
                <p className="mt-1 text-[11px] text-gray-400">Send a POST request with the submission JSON to this URL.</p>
                {integrations.webhookEnabled && (
                  <div className="mt-2">
                    <TextField label="Webhook URL" value={integrations.webhookUrl} onChange={(v) => updateGroup("integrations", { webhookUrl: v })} placeholder="https://your-endpoint.com/webhook" />
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-gray-700/50 bg-[#2E2E2E] p-3 opacity-60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Google Sheets</span>
                  <span className="rounded bg-gray-700 px-2 py-0.5 text-[10px] text-gray-300">Coming soon</span>
                </div>
                <p className="mt-1 text-[11px] text-gray-400">Not yet available on this backend -- the UI is here so it can be enabled without another rebuild.</p>
              </div>

              <div className="rounded-lg border border-gray-700/50 bg-[#2E2E2E] p-3 opacity-60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">CRM</span>
                  <span className="rounded bg-gray-700 px-2 py-0.5 text-[10px] text-gray-300">Coming soon</span>
                </div>
                <p className="mt-1 text-[11px] text-gray-400">Not yet available on this backend.</p>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PREVIEW PANEL */}
        <div className="flex flex-1 flex-col overflow-hidden bg-[#0F0F0F]">
          <div className="flex items-center justify-center gap-2 border-b border-gray-800 bg-[#1A1A1A] py-2">
            {[
              { key: "desktop", Icon: Monitor },
              { key: "tablet", Icon: Tablet },
              { key: "mobile", Icon: Smartphone },
            ].map(({ key, Icon }) => (
              <button
                key={key}
                onClick={() => setPreviewDevice(key)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${previewDevice === key ? "bg-gray-700 text-white" : "text-gray-400 hover:text-gray-200"}`}
              >
                <Icon size={13} /> {key}
              </button>
            ))}
          </div>

          <div className="flex flex-1 items-start justify-center overflow-auto p-8">
            <style>{appearance.customCss || ""}</style>
            <div
              className="overflow-hidden rounded-2xl border border-gray-800 shadow-2xl transition-all"
              style={{ width: DEVICE_FRAME_WIDTH[previewDevice], maxWidth: "100%" }}
            >
              <div
                style={{
                  backgroundColor: appearance.formBackground || "#ffffff",
                  maxWidth: layout.formWidth || 640,
                  margin: layout.alignment === "center" ? "0 auto" : layout.alignment === "right" ? "0 0 0 auto" : "0",
                  padding: layout.padding ?? 32,
                  fontFamily: appearance.fontFamily || "system-ui",
                  fontSize: appearance.fontSize ?? 14,
                }}
              >
                {header.enabled && header.title && <h2 className="mb-1 text-lg font-bold" style={{ color: appearance.labelColor || "#111827" }}>{header.title}</h2>}
                {header.enabled && header.description && <p className="mb-4 text-sm" style={{ color: appearance.descriptionColor || "#6b7280" }}>{header.description}</p>}

                <div className="grid" style={{ gridTemplateColumns: `repeat(${previewColumns}, 1fr)`, columnGap: layout.columnGap ?? 20, rowGap: layout.rowGap ?? 20 }}>
                  {fields.map((field, idx) => (
                    <PreviewField key={idx} field={field} appearance={appearance} labelPosition={layout.labelPosition} spanFull={field.width === "full" || previewColumns === 1} />
                  ))}
                </div>

                <div className="mt-5" style={{ textAlign: button.alignment || "left" }}>
                  <button
                    type="button"
                    className="cursor-default"
                    style={{
                      width: button.width === "full" ? "100%" : "auto",
                      backgroundColor: button.backgroundColor || "#dc2626",
                      color: button.textColor || "#ffffff",
                      borderRadius: button.radius ?? 8,
                      padding: "12px 24px",
                      fontSize: button.fontSize ?? 15,
                      fontWeight: button.fontWeight ?? 700,
                      border: "none",
                    }}
                  >
                    {button.text || "Submit"}
                  </button>
                </div>

                {settings.recaptchaEnabled && <p className="mt-3 text-[11px]" style={{ color: appearance.descriptionColor || "#6b7280" }}>This site is protected by reCAPTCHA.</p>}
                {footer.enabled && footer.text && <p className="mt-4 text-center text-[12px]" style={{ color: appearance.descriptionColor || "#6b7280" }}>{footer.text}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewField({ field, appearance, labelPosition, spanFull }) {
  const wrapperStyle = spanFull ? { gridColumn: "1 / -1" } : {};
  if (field.field_type === "hidden") return null;

  const labelEl =
    labelPosition !== "hidden" ? (
      <label className="mb-1.5 block text-sm font-semibold" style={{ color: appearance.labelColor || "#111827" }}>
        {field.label} {field.required && <span style={{ color: "#dc2626" }}>*</span>}
      </label>
    ) : null;

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    backgroundColor: appearance.fieldBackground || "#f3f4f6",
    color: appearance.fieldTextColor || "#111827",
    border: `${appearance.fieldBorderWidth ?? 1}px solid ${appearance.fieldBorderColor || "#d1d5db"}`,
    borderRadius: appearance.fieldRadius ?? 8,
    padding: "10px 12px",
    fontSize: "inherit",
    fontFamily: "inherit",
  };

  let control;
  switch (field.field_type) {
    case "long_text":
      control = <textarea readOnly placeholder={field.placeholder} style={{ ...inputStyle, minHeight: 80, resize: "none" }} />;
      break;
    case "dropdown":
      control = (
        <select disabled style={inputStyle}>
          <option>{field.placeholder || "Select..."}</option>
          {(field.options_json || []).map((o, i) => (
            <option key={i}>{o.label}</option>
          ))}
        </select>
      );
      break;
    case "radio":
    case "checkbox":
    case "multiple_checkbox":
      control = (
        <div className="space-y-1.5">
          {(field.options_json || []).map((o, i) => (
            <label key={i} className="flex items-center gap-2 text-sm" style={{ color: appearance.fieldTextColor || "#111827" }}>
              <input type={field.field_type === "radio" ? "radio" : "checkbox"} disabled /> {o.label}
            </label>
          ))}
        </div>
      );
      break;
    case "image_selection":
      control = (
        <div className="grid grid-cols-2 gap-2">
          {(field.options_json || []).map((o, i) => (
            <div key={i} className="rounded border p-2 text-center text-xs" style={{ borderColor: appearance.fieldBorderColor || "#d1d5db" }}>
              <div className="mb-1 flex h-16 items-center justify-center rounded bg-gray-100 text-gray-400">
                <ImageIcon size={20} />
              </div>
              {o.label}
            </div>
          ))}
        </div>
      );
      break;
    case "file_upload":
      control = <input type="file" disabled style={inputStyle} />;
      break;
    case "date":
      control = <input type="date" disabled style={inputStyle} />;
      break;
    case "time":
      control = <input type="time" disabled style={inputStyle} />;
      break;
    default:
      control = <input type="text" readOnly placeholder={field.placeholder} style={inputStyle} />;
  }

  return (
    <div style={wrapperStyle}>
      {labelEl}
      {field.description && (
        <p className="mb-1.5 text-xs" style={{ color: appearance.descriptionColor || "#6b7280" }}>
          {field.description}
        </p>
      )}
      {control}
    </div>
  );
}

function ClipboardListIconFallback() {
  return <Pencil size={15} />;
}

function Section({ title, isOpen, onToggle, children }) {
  return (
    <div className="rounded-lg border border-gray-700/50 bg-[#282828] overflow-hidden">
      <button onClick={onToggle} className="flex w-full items-center justify-between p-3 text-left hover:bg-[#2E2E2E]">
        <span className="text-xs font-semibold text-white">{title}</span>
        <ChevronRight size={14} className={`text-gray-400 transition-transform ${isOpen ? "rotate-90" : ""}`} />
      </button>
      {isOpen && <div className="border-t border-gray-700/50 p-3">{children}</div>}
    </div>
  );
}

function TextField({ label, value, onChange, placeholder }) {
  const [local, setLocal] = useState(value || "");
  useEffect(() => setLocal(value || ""), [value]);
  return (
    <div>
      <label className="mb-1 block text-[11px] text-gray-400">{label}</label>
      <input
        type="text"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white"
      />
    </div>
  );
}

function TextAreaField({ label, value, onChange, rows = 3 }) {
  const [local, setLocal] = useState(value || "");
  useEffect(() => setLocal(value || ""), [value]);
  return (
    <div>
      <label className="mb-1 block text-[11px] text-gray-400">{label}</label>
      <textarea
        rows={rows}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={(e) => onChange(e.target.value)}
        className="w-full resize-none rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white"
      />
    </div>
  );
}

function ColorField({ label, value, onChange }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-gray-400">{label}</label>
      <input type="color" value={value || "#111827"} onChange={(e) => onChange(e.target.value)} className="h-8 w-full cursor-pointer rounded border border-gray-600 bg-[#1E1E1E]" />
    </div>
  );
}

function NumberField({ label, value, onChange }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-gray-400">{label}</label>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white" />
    </div>
  );
}

function SliderField({ label, value, min, max, onChange }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-gray-400">
        {label}: {value}px
      </label>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </div>
  );
}

function SegmentedField({ label, value, options, onChange }) {
  return (
    <div>
      {label && <label className="mb-1.5 block text-xs text-gray-400">{label}</label>}
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`rounded-lg border py-1.5 text-xs font-medium ${value === opt.value ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-gray-700 text-gray-300 hover:border-gray-500"}`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ToggleRow({ label, checked, onChange, disabledNote }) {
  return (
    <div>
      <label className="flex items-center justify-between rounded-lg bg-[#2E2E2E] border border-gray-700/50 px-3 py-2.5 text-xs text-gray-200">
        {label}
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      </label>
      {disabledNote && <p className="mt-1 text-[10px] text-amber-400">{disabledNote}</p>}
    </div>
  );
}

export default ContactFormEditorPage;