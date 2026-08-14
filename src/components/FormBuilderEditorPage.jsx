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
  MapPin,
  Globe,
  PenTool,
  Star,
  ThumbsUp,
  Smile,
} from "lucide-react";
import { formBuilderApi } from "../api/formBuilder.js";
import { motion, AnimatePresence } from "framer-motion";

const FIELD_TYPE_META = {
  short_text: { label: "Short Text", icon: Type, color: "#16a34a" },
  long_text: { label: "Long Text", icon: AlignLeft, color: "#16a34a" },
  email: { label: "Email", icon: MailIcon, color: "#16a34a" },
  website: { label: "Website", icon: Globe, color: "#16a34a" },
  phone: { label: "Phone", icon: PhoneIcon, color: "#16a34a" },
  number: { label: "Number", icon: Hash, color: "#16a34a" },
  date: { label: "Date", icon: Calendar, color: "#7c3aed" },
  time: { label: "Time", icon: Clock, color: "#7c3aed" },
  address: { label: "Address", icon: MapPin, color: "#16a34a" },
  country: { label: "Country", icon: Globe, color: "#7c3aed" },
  file_upload: { label: "File Upload", icon: Upload, color: "#7c3aed" },
  hidden: { label: "Hidden Field", icon: EyeOff, color: "#6b7280" },
  label: { label: "Label Text", icon: Type, color: "#0ea5e9" },
  heading: { label: "Heading", icon: Type, color: "#0ea5e9" },
  paragraph: { label: "Paragraph", icon: AlignLeft, color: "#0ea5e9" },
  choice: { label: "Multiple Choice", icon: CircleDot, color: "#7c3aed" },
  checkbox: { label: "Checkbox", icon: CheckSquare, color: "#7c3aed" },
  image_choice: { label: "Image Choice", icon: ImageIcon, color: "#7c3aed" },
  dropdown: { label: "Dropdown", icon: ChevronDown, color: "#7c3aed" },
  consent: { label: "Consent", icon: CheckSquare, color: "#ea580c" },
  signature: { label: "Signature", icon: PenTool, color: "#ea580c" },
  star_scale: { label: "Star Rating", icon: Star, color: "#eab308" },
  number_scale: { label: "Number Scale", icon: Hash, color: "#eab308" },
  thumb_scale: { label: "Thumbs Rating", icon: ThumbsUp, color: "#eab308" },
  smiley_scale: { label: "Smiley Rating", icon: Smile, color: "#eab308" },
};

const OPTION_BASED_TYPES = new Set(["choice", "checkbox", "image_choice", "dropdown"]);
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
    width: "full",
    options_json: OPTION_BASED_TYPES.has(type) ? [{ label: "Option 1", value: "option_1" }] : null,
    validation_json: type === "file_upload" ? { allowedFileTypes: ["pdf", "jpg", "png"], maxFileSizeMb: 5 } : null,
    error_message: "",
  };
  return field;
}

export default function FormBuilderEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [widget, setWidget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(""); 
  const [activeTab, setActiveTab] = useState("build");
  const [deviceView, setDeviceView] = useState("desktop");
  
  // Field Editor State
  const [editingFieldIndex, setEditingFieldIndex] = useState(null);
  const [showAddFieldModal, setShowAddFieldModal] = useState(false);

  // Template Modal
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  // Submissions Modal
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  const saveTimeout = useRef(null);

  useEffect(() => {
    loadWidget();
  }, [id]);

  async function loadWidget() {
    setLoading(true);
    try {
      const data = await formBuilderApi.get(id);
      setWidget(data);
      if (data.fields.length === 0) {
        setShowTemplateModal(true);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load widget.");
    } finally {
      setLoading(false);
    }
  }

  const triggerSave = (newWidgetData) => {
    setWidget(newWidgetData);
    setSaveStatus("Saving...");
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(async () => {
      try {
        setSaving(true);
        // Clean up the fields before saving
        const cleanedFields = newWidgetData.fields.map(f => {
            const copy = {...f};
            delete copy.id;
            delete copy.sort_order;
            return copy;
        });

        // We only send the parts that are modified to avoid full payload if possible, 
        // but for simplicity we send everything.
        const payload = {
          name: newWidgetData.name,
          status: newWidgetData.status,
          fields: cleanedFields,
          header: newWidgetData.header,
          email: newWidgetData.email,
          layout: newWidgetData.layout,
          appearance: newWidgetData.appearance,
          settings: newWidgetData.settings,
          integrations: newWidgetData.integrations,
        };

        await formBuilderApi.update(id, payload);
        setSaveStatus("Saved");
        setTimeout(() => {
          if (saveStatus === "Saved") setSaveStatus("");
        }, 2000);
      } catch (err) {
        console.error("Save error:", err);
        setSaveStatus("Error saving");
      } finally {
        setSaving(false);
      }
    }, 1000);
  };

  const updateField = (index, updates) => {
    const updated = { ...widget };
    updated.fields[index] = { ...updated.fields[index], ...updates };
    triggerSave(updated);
  };

  const deleteField = (index) => {
    const updated = { ...widget };
    updated.fields.splice(index, 1);
    triggerSave(updated);
    if (editingFieldIndex === index) setEditingFieldIndex(null);
    else if (editingFieldIndex > index) setEditingFieldIndex(editingFieldIndex - 1);
  };

  const moveField = (index, direction) => {
    if (direction === -1 && index === 0) return;
    if (direction === 1 && index === widget.fields.length - 1) return;
    const updated = { ...widget };
    const temp = updated.fields[index];
    updated.fields[index] = updated.fields[index + direction];
    updated.fields[index + direction] = temp;
    triggerSave(updated);
    if (editingFieldIndex === index) setEditingFieldIndex(index + direction);
    else if (editingFieldIndex === index + direction) setEditingFieldIndex(index);
  };

  const addField = (type) => {
    const existingNames = new Set(widget.fields.map((f) => f.field_name));
    const newField = defaultFieldFor(type, existingNames);
    const updated = { ...widget };
    updated.fields.push(newField);
    triggerSave(updated);
    setShowAddFieldModal(false);
    setEditingFieldIndex(updated.fields.length - 1);
  };

  const duplicateField = (index) => {
    const existingNames = new Set(widget.fields.map((f) => f.field_name));
    const toCopy = { ...widget.fields[index] };
    toCopy.field_name = slugify(toCopy.label, existingNames);
    
    const updated = { ...widget };
    updated.fields.splice(index + 1, 0, toCopy);
    triggerSave(updated);
    setEditingFieldIndex(index + 1);
  };

  const togglePublish = async () => {
    try {
      setSaving(true);
      const data = await formBuilderApi.publish(id);
      setWidget(data);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to publish");
    } finally {
      setSaving(false);
    }
  };

  const loadSubmissions = async () => {
    setLoadingSubmissions(true);
    setShowSubmissionsModal(true);
    try {
      const data = await formBuilderApi.submissions(id);
      setSubmissions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const applyTemplate = (templateFields) => {
    const updated = { ...widget };
    updated.fields = templateFields;
    triggerSave(updated);
    setShowTemplateModal(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !widget) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center">
        <p className="mb-4 text-red-600">{error || "Widget not found"}</p>
        <button onClick={() => navigate("/dashboard/widgets/form-builder")} className="gradient-btn px-4 py-2 rounded">
          Back to List
        </button>
      </div>
    );
  }

  const { appearance, layout, header, email, settings } = widget;

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col bg-gray-50 overflow-hidden">
      {/* Topbar */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">
        <div className="flex items-center gap-4">
          <input
            type="text"
            value={widget.name}
            onChange={(e) => triggerSave({ ...widget, name: e.target.value })}
            className="rounded border-transparent bg-transparent px-2 py-1 text-lg font-bold text-gray-900 transition-colors hover:bg-gray-100 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          />
          {saveStatus && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              {saveStatus === "Saving..." ? (
                <div className="h-3 w-3 animate-spin rounded-full border-[1.5px] border-gray-400 border-t-transparent" />
              ) : (
                <CloudCheck size={14} className="text-green-600" />
              )}
              {saveStatus}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadSubmissions}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
          >
            <ListChecks size={16} /> Submissions ({widget.submission_count})
          </button>
          <div className="h-6 w-px bg-gray-200" />
          <button
            onClick={togglePublish}
            disabled={saving}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              widget.status === "published"
                ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                : "gradient-btn"
            }`}
          >
            {widget.status === "published" ? "Unpublish" : "Publish Form"}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Navigation */}
        <div className="w-16 shrink-0 flex-col border-r border-gray-200 bg-white py-4 md:w-64 md:flex">
          <nav className="flex flex-col gap-1 px-2 md:px-3">
            {[
              { id: "build", icon: Puzzle, label: "Build" },
              { id: "layout", icon: LayoutGrid, label: "Layout" },
              { id: "appearance", icon: Palette, label: "Appearance" },
              { id: "email", icon: Mail, label: "Email" },
              { id: "settings", icon: SettingsIcon, label: "Settings" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                  activeTab === tab.id
                    ? "bg-primary-50 text-primary-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
                title={tab.label}
              >
                <tab.icon size={20} className="shrink-0" />
                <span className="hidden text-sm font-medium md:block">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Settings Panel */}
        <div className="w-80 shrink-0 border-r border-gray-200 bg-white overflow-y-auto">
          {activeTab === "build" && (
            <div className="flex h-full flex-col">
              <div className="border-b border-gray-100 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900">Fields</h2>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {widget.fields.map((field, idx) => {
                  const meta = FIELD_TYPE_META[field.field_type] || FIELD_TYPE_META.short_text;
                  const isEditing = editingFieldIndex === idx;
                  
                  return (
                    <div key={idx} className={`rounded-lg border transition-all ${isEditing ? 'border-primary-500 shadow-sm ring-1 ring-primary-500' : 'border-gray-200 hover:border-gray-300'}`}>
                      <div 
                        className={`flex items-center justify-between p-3 cursor-pointer ${isEditing ? 'bg-primary-50/50' : 'bg-white'}`}
                        onClick={() => setEditingFieldIndex(isEditing ? null : idx)}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <GripVertical size={16} className="text-gray-400 cursor-grab shrink-0" />
                          <div className="flex items-center justify-center w-8 h-8 rounded bg-gray-100 shrink-0">
                            <meta.icon size={16} color={meta.color} />
                          </div>
                          <div className="truncate">
                            <p className="text-sm font-medium text-gray-900 truncate">{field.label || "Unnamed Field"}</p>
                            <p className="text-xs text-gray-500 truncate">{meta.label}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <ChevronRight size={16} className={`text-gray-400 transition-transform ${isEditing ? 'rotate-90' : ''}`} />
                        </div>
                      </div>
                      
                      {isEditing && (
                        <div className="border-t border-gray-100 p-4 bg-gray-50/50 space-y-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Label</label>
                            <input type="text" value={field.label} onChange={(e) => updateField(idx, {label: e.target.value})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none" />
                          </div>
                          
                          {field.field_type !== "heading" && field.field_type !== "paragraph" && field.field_type !== "label" && (
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">Required</label>
                              <div className="flex items-center mt-1">
                                <input type="checkbox" checked={field.required} onChange={(e) => updateField(idx, {required: e.target.checked})} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 mr-2" />
                                <span className="text-sm text-gray-700">Make this field required</span>
                              </div>
                            </div>
                          )}
                          
                          {(field.field_type === "short_text" || field.field_type === "long_text" || field.field_type === "email" || field.field_type === "phone" || field.field_type === "number" || field.field_type === "website" || field.field_type === "date" || field.field_type === "time") && (
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">Placeholder</label>
                              <input type="text" value={field.placeholder || ""} onChange={(e) => updateField(idx, {placeholder: e.target.value})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none" />
                            </div>
                          )}

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Width</label>
                            <select value={field.width} onChange={(e) => updateField(idx, {width: e.target.value})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none">
                              <option value="full">Full Width</option>
                              <option value="half">Half Width</option>
                            </select>
                          </div>
                          
                          {OPTION_BASED_TYPES.has(field.field_type) && (
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-2">Options</label>
                              {(field.options_json || []).map((opt, optIdx) => (
                                <div key={optIdx} className="flex items-center gap-2 mb-2">
                                  <input 
                                    type="text" 
                                    value={opt.label}
                                    onChange={(e) => {
                                      const newOpts = [...field.options_json];
                                      newOpts[optIdx].label = e.target.value;
                                      newOpts[optIdx].value = e.target.value.toLowerCase().replace(/\s+/g, '_');
                                      updateField(idx, {options_json: newOpts});
                                    }}
                                    className="flex-1 rounded border-gray-300 p-1.5 text-sm border focus:ring-1 focus:ring-primary-500 outline-none"
                                  />
                                  <button 
                                    onClick={() => {
                                      const newOpts = [...field.options_json];
                                      newOpts.splice(optIdx, 1);
                                      updateField(idx, {options_json: newOpts});
                                    }}
                                    className="p-1.5 text-gray-400 hover:text-red-500"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              ))}
                              <button 
                                onClick={() => {
                                  const newOpts = [...(field.options_json || [])];
                                  newOpts.push({label: `Option ${newOpts.length + 1}`, value: `option_${newOpts.length + 1}`});
                                  updateField(idx, {options_json: newOpts});
                                }}
                                className="text-xs text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1 mt-1"
                              >
                                <Plus size={12} /> Add Option
                              </button>
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-2 mt-4 border-t border-gray-200">
                            <div className="flex gap-1">
                              <button onClick={() => moveField(idx, -1)} disabled={idx === 0} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded disabled:opacity-30"><ChevronDown size={14} className="rotate-180" /></button>
                              <button onClick={() => moveField(idx, 1)} disabled={idx === widget.fields.length - 1} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded disabled:opacity-30"><ChevronDown size={14} /></button>
                            </div>
                            <div className="flex gap-1">
                              <button onClick={() => duplicateField(idx)} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded" title="Duplicate"><Copy size={14} /></button>
                              <button onClick={() => deleteField(idx)} className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="Delete"><Trash2 size={14} /></button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <div className="p-4 border-t border-gray-200">
                <button 
                  onClick={() => setShowAddFieldModal(true)}
                  className="w-full flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary-200 bg-primary-50/50 py-3 text-sm font-medium text-primary-700 hover:bg-primary-50 transition-colors"
                >
                  <Plus size={18} /> Add Field
                </button>
              </div>
            </div>
          )}
          
          {activeTab === "layout" && (
            <div className="p-6 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Layout Settings</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Form Title</label>
                <input type="text" value={header.title} onChange={(e) => triggerSave({...widget, header: {...header, title: e.target.value}})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-primary-500" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea rows={3} value={header.description} onChange={(e) => triggerSave({...widget, header: {...header, description: e.target.value}})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-primary-500" />
              </div>
              
              <div className="pt-4 border-t border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2">Form Width</label>
                <select value={layout.formWidth} onChange={(e) => triggerSave({...widget, layout: {...layout, formWidth: e.target.value}})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-primary-500">
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                  <option value="full">Full Width</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Label Position</label>
                <select value={layout.labelPosition} onChange={(e) => triggerSave({...widget, layout: {...layout, labelPosition: e.target.value}})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-primary-500">
                  <option value="top">Top</option>
                  <option value="left">Left</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="p-6 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Appearance</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Button Color</label>
                <div className="flex gap-2">
                  <input type="color" value={appearance.button?.backgroundColor || "#008000"} onChange={(e) => triggerSave({...widget, appearance: {...appearance, button: {...appearance.button, backgroundColor: e.target.value}}})} className="h-8 w-8 rounded border border-gray-300 cursor-pointer" />
                  <input type="text" value={appearance.button?.backgroundColor || "#008000"} onChange={(e) => triggerSave({...widget, appearance: {...appearance, button: {...appearance.button, backgroundColor: e.target.value}}})} className="flex-1 rounded border-gray-300 p-1 text-sm border" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Button Text Color</label>
                <div className="flex gap-2">
                  <input type="color" value={appearance.button?.textColor || "#ffffff"} onChange={(e) => triggerSave({...widget, appearance: {...appearance, button: {...appearance.button, textColor: e.target.value}}})} className="h-8 w-8 rounded border border-gray-300 cursor-pointer" />
                  <input type="text" value={appearance.button?.textColor || "#ffffff"} onChange={(e) => triggerSave({...widget, appearance: {...appearance, button: {...appearance.button, textColor: e.target.value}}})} className="flex-1 rounded border-gray-300 p-1 text-sm border" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Form Background</label>
                <div className="flex gap-2">
                  <input type="color" value={appearance.formBackground || "#ffffff"} onChange={(e) => triggerSave({...widget, appearance: {...appearance, formBackground: e.target.value}})} className="h-8 w-8 rounded border border-gray-300 cursor-pointer" />
                  <input type="text" value={appearance.formBackground || "#ffffff"} onChange={(e) => triggerSave({...widget, appearance: {...appearance, formBackground: e.target.value}})} className="flex-1 rounded border-gray-300 p-1 text-sm border" />
                </div>
              </div>
            </div>
          )}

          {activeTab === "email" && (
            <div className="p-6 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Email Notifications</h2>
              
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">Send Notifications</label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={email.sendNotification || false} onChange={(e) => triggerSave({...widget, email: {...email, sendNotification: e.target.checked}})} className="sr-only peer" />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
              
              {email.sendNotification && (
                <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Recipient Email</label>
                    <input type="email" value={email.recipientEmail || ""} onChange={(e) => triggerSave({...widget, email: {...email, recipientEmail: e.target.value}})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-primary-500" placeholder="you@example.com" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Subject</label>
                    <input type="text" value={email.subject || ""} onChange={(e) => triggerSave({...widget, email: {...email, subject: e.target.value}})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-primary-500" />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <div className="p-6 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Settings</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">On Submit Success</label>
                <select value={settings.successBehavior} onChange={(e) => triggerSave({...widget, settings: {...settings, successBehavior: e.target.value}})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-primary-500">
                  <option value="message">Show Message</option>
                  <option value="redirect">Redirect to URL</option>
                </select>
              </div>
              
              {settings.successBehavior === "message" ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Success Message</label>
                  <textarea rows={3} value={settings.successMessage} onChange={(e) => triggerSave({...widget, settings: {...settings, successMessage: e.target.value}})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-primary-500" />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Redirect URL</label>
                  <input type="url" placeholder="https://" value={settings.redirectUrl} onChange={(e) => triggerSave({...widget, settings: {...settings, redirectUrl: e.target.value}})} className="w-full rounded border-gray-300 p-2 text-sm border focus:ring-primary-500" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live Preview Panel */}
        <div className="flex flex-1 flex-col bg-gray-100">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4">
            <span className="text-sm font-medium text-gray-500"></span>
            <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
              {[
                { id: "desktop", icon: Monitor },
                { id: "tablet", icon: Tablet },
                { id: "mobile", icon: Smartphone },
              ].map((device) => (
                <button
                  key={device.id}
                  onClick={() => setDeviceView(device.id)}
                  className={`rounded p-1.5 transition-colors ${
                    deviceView === device.id
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-400 hover:text-gray-700"
                  }`}
                >
                  <device.icon size={16} />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto p-4 md:p-8">
            <div
              className="transition-all duration-300 ease-out"
              style={{ width: DEVICE_FRAME_WIDTH[deviceView] }}
            >
              {/* Actual Form Preview */}
              <div 
                className="w-full mx-auto shadow-sm rounded-lg border border-gray-200 p-8"
                style={{ 
                  backgroundColor: appearance.formBackground || "#ffffff", 
                  fontFamily: appearance.fontFamily,
                  maxWidth: layout.formWidth === 'small' ? '400px' : layout.formWidth === 'medium' ? '600px' : layout.formWidth === 'large' ? '800px' : '100% '
                }}
              >
                {header.enabled && (header.title || header.description) && (
                  <div className={`mb-6 text-${header.alignment || 'left'}`}>
                    {header.title && <h2 className="text-2xl font-bold mb-2" style={{ color: appearance.labelColor }}>{header.title}</h2>}
                    {header.description && <p style={{ color: appearance.descriptionColor }}>{header.description}</p>}
                  </div>
                )}

                <div className="flex flex-wrap -mx-2">
                  {widget.fields.map((field, idx) => {
                    const widthClass = field.width === "half" ? "w-1/2" : "w-full";
                    return (
                      <div key={idx} className={`${widthClass} px-2 mb-4 ${layout.labelPosition === 'left' ? 'flex items-start gap-4' : ''}`}>
                        {field.field_type !== "heading" && field.field_type !== "paragraph" && field.field_type !== "hidden" && (
                          <label className={`text-sm font-medium mb-1 ${layout.labelPosition === 'left' ? 'w-1/3 shrink-0 pt-2.5' : 'block'}`} style={{ color: appearance.labelColor }}>
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                          </label>
                        )}
                        
                        <div className={layout.labelPosition === 'left' ? 'flex-1' : 'w-full'}>
                          {(field.field_type === "short_text" || field.field_type === "email" || field.field_type === "phone" || field.field_type === "number" || field.field_type === "website" || field.field_type === "date" || field.field_type === "time" || field.field_type === "name" || field.field_type === "address" || field.field_type === "country") && (
                            <input 
                              type={field.field_type === 'email' ? 'email' : field.field_type === 'number' ? 'number' : field.field_type === 'date' ? 'date' : field.field_type === 'time' ? 'time' : 'text'}
                              placeholder={field.placeholder}
                              className="w-full p-2.5 rounded border outline-none"
                              style={{ 
                                backgroundColor: appearance.fieldBackground, 
                                borderColor: appearance.fieldBorderColor,
                                borderRadius: `${appearance.fieldRadius || 8}px` 
                              }}
                            />
                          )}

                        {field.field_type === "long_text" && (
                          <textarea 
                            placeholder={field.placeholder}
                            rows={4}
                            className="w-full p-2.5 rounded border outline-none"
                            style={{ 
                              backgroundColor: appearance.fieldBackground, 
                              borderColor: appearance.fieldBorderColor,
                              borderRadius: `${appearance.fieldRadius}px` 
                            }}
                          />
                        )}

                        {field.field_type === "choice" && (
                          <div className="space-y-2">
                            {(field.options_json || []).map((opt, oIdx) => (
                              <div key={oIdx} className="flex items-center gap-2">
                                <input type="radio" name={`preview_radio_${idx}`} />
                                <span className="text-sm" style={{ color: appearance.labelColor }}>{opt.label}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {field.field_type === "checkbox" && (
                          <div className="space-y-2">
                            {(field.options_json || []).map((opt, oIdx) => (
                              <div key={oIdx} className="flex items-center gap-2">
                                <input type="checkbox" />
                                <span className="text-sm" style={{ color: appearance.labelColor }}>{opt.label}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {field.field_type === "dropdown" && (
                          <select 
                            className="w-full p-2.5 rounded border outline-none"
                            style={{ 
                              backgroundColor: appearance.fieldBackground, 
                              borderColor: appearance.fieldBorderColor,
                              borderRadius: `${appearance.fieldRadius || 8}px` 
                            }}
                          >
                            <option>Select an option...</option>
                            {(field.options_json || []).map((opt, oIdx) => (
                              <option key={oIdx} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        )}
                        
                        {field.field_type === "file_upload" && (
                          <div 
                            className="w-full p-6 flex flex-col items-center justify-center rounded border-2 border-dashed"
                            style={{ 
                              backgroundColor: appearance.fieldBackground, 
                              borderColor: appearance.fieldBorderColor,
                              borderRadius: `${appearance.fieldRadius || 8}px` 
                            }}
                          >
                            <Upload size={24} className="text-gray-400 mb-2" />
                            <span className="text-sm font-medium text-gray-500">Click or drag file to this area</span>
                          </div>
                        )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className={`mt-6 text-${appearance.button?.alignment || 'left'}`}>
                  <button 
                    onClick={(e) => { e.preventDefault(); alert("This is a live preview. Your form looks great!"); }}
                    className="px-6 py-2.5 font-medium transition-colors"
                    style={{
                      backgroundColor: appearance.button?.backgroundColor || "#008000",
                      color: appearance.button?.textColor || "#ffffff",
                      borderRadius: `${appearance.button?.radius || 8}px`,
                      width: appearance.button?.width === "full" ? "100%" : "auto"
                    }}
                  >
                    {appearance.button?.text || "Submit"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Field Modal */}
      <AnimatePresence>
        {showAddFieldModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAddFieldModal(false)} className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed left-1/2 top-1/2 z-50 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Add Field</h2>
                <button onClick={() => setShowAddFieldModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto p-1">
                {Object.entries(FIELD_TYPE_META).map(([type, meta]) => (
                  <button 
                    key={type}
                    onClick={() => addField(type)}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-200 bg-white hover:border-primary-500 hover:bg-primary-50/50 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-50">
                      <meta.icon size={20} color={meta.color} />
                    </div>
                    <span className="text-xs font-medium text-gray-700 text-center">{meta.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Templates Modal */}
      <AnimatePresence>
        {showTemplateModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed left-1/2 top-1/2 z-50 w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-2xl">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Choose a Template</h2>
              <p className="text-sm text-gray-500 mb-6">Start with a pre-built form or create from scratch.</p>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <button 
                  onClick={() => applyTemplate([])}
                  className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-dashed border-gray-300 hover:border-primary-500 hover:bg-primary-50 transition-all text-gray-500 hover:text-primary-600"
                >
                  <Plus size={32} />
                  <span className="font-medium">Blank Form</span>
                </button>
                
                <button 
                  onClick={() => applyTemplate([
                    {field_type: "short_text", field_name: "name", label: "Name", required: true, width: "full", sort_order: 0},
                    {field_type: "email", field_name: "email", label: "Email", required: true, width: "full", sort_order: 1},
                    {field_type: "long_text", field_name: "message", label: "Message", required: true, width: "full", sort_order: 2},
                  ])}
                  className="flex flex-col items-start gap-3 p-4 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all text-left"
                >
                  <div className="p-2 rounded bg-green-50 text-green-600"><MailIcon size={20} /></div>
                  <h3 className="font-semibold text-gray-900">Contact Form</h3>
                  <p className="text-xs text-gray-500">Basic name, email, and message fields.</p>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Submissions Modal */}
      <AnimatePresence>
        {showSubmissionsModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSubmissionsModal(false)} className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed left-1/2 top-1/2 z-50 w-full max-w-4xl max-h-[80vh] flex flex-col -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900">Form Submissions</h2>
                <button onClick={() => setShowSubmissionsModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <div className="flex-1 overflow-auto p-6">
                {loadingSubmissions ? (
                  <div className="flex justify-center p-8"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" /></div>
                ) : submissions.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">No submissions yet.</div>
                ) : (
                  <div className="space-y-4">
                    {submissions.map((sub) => (
                      <div key={sub.id} className="border border-gray-200 rounded-lg p-4 shadow-sm relative">
                        <div className="text-xs text-gray-400 mb-2">{new Date(sub.submitted_at).toLocaleString()}</div>
                        <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                          {Object.entries(sub.data || {}).map(([key, val]) => (
                            <div key={key}>
                              <span className="text-xs font-semibold text-gray-600 block">{key}</span>
                              <span className="text-sm text-gray-900">{typeof val === 'object' ? JSON.stringify(val) : String(val)}</span>
                            </div>
                          ))}
                        </div>
                        <button 
                          onClick={async () => {
                            if(window.confirm("Delete submission?")) {
                              await formBuilderApi.deleteSubmission(id, sub.id);
                              loadSubmissions();
                            }
                          }}
                          className="absolute top-4 right-4 text-red-500 hover:text-red-700"
                        ><Trash2 size={16} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
