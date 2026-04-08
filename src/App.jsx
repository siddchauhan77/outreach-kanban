import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  ChevronRight,
  Target,
  Zap,
  CheckCircle,
  X,
  Edit3,
  Send,
  RefreshCw,
  Eye,
  EyeOff,
  Trophy,
  AlertCircle,
  Map
} from 'lucide-react';

// --- Configuration & Data ---

const STAGES = {
  IDEA: 'Brain Dump',
  ENRICH: 'Enriched',
  DRAFT: 'Drafted',
  SENT: 'Contacted',
  FOLLOWUP: 'Follow-Up',
  OUTCOME: 'Outcome'
};

const DAY_GUIDES = [
  { day: 1, title: "The Brain Dump", goal: "Add 10 leads to the canvas. No contact info, just names or companies.", target: 10, metric: 'IDEA' },
  { day: 2, title: "The Enrichment", goal: "Edit your leads and add URLs or target platforms.", target: 10, metric: 'ENRICH' },
  { day: 3, title: "The Framework", goal: "Draft your core offer/hook for at least 5 leads.", target: 5, metric: 'DRAFT' },
  { day: 4, title: "The AI Assist", goal: "Finish drafting openers for the rest of your board.", target: 10, metric: 'DRAFT' },
  { day: 5, title: "The Test Run", goal: "Move 1 lead to Contacted. Message a peer just to test the system.", target: 1, metric: 'SENT' },
  { day: 6, title: "Micro-Ramp", goal: "Send 5 messages today.", target: 5, metric: 'SENT_TODAY' },
  { day: 7, title: "Micro-Ramp", goal: "Send 5 messages today.", target: 5, metric: 'SENT_TODAY' },
  { day: 8, title: "Micro-Ramp", goal: "Send 5 messages today.", target: 5, metric: 'SENT_TODAY' },
  { day: 9, title: "Volume Creep", goal: "Send 10 messages today.", target: 10, metric: 'SENT_TODAY' },
  { day: 10, title: "Volume Creep", goal: "Send 10 messages today.", target: 10, metric: 'SENT_TODAY' },
  { day: 11, title: "Volume Creep", goal: "Send 10 messages today.", target: 10, metric: 'SENT_TODAY' },
  { day: 12, title: "The Habit", goal: "Send 20 messages today. Focus strictly on the inputs.", target: 20, metric: 'SENT_TODAY' },
  { day: 13, title: "The Habit", goal: "Send 20 messages today. Focus strictly on the inputs.", target: 20, metric: 'SENT_TODAY' },
  { day: 14, title: "The Habit", goal: "Send 20 messages today. You are now executing a system.", target: 20, metric: 'SENT_TODAY' },
  { day: 15, title: "The Input Shift", goal: "Rejections are just data. Categorize any replies or non-replies.", target: 0, metric: 'NONE' },
  { day: 16, title: "Tweaking Copy", goal: "Draft a new angle for your next batch of leads.", target: 25, metric: 'DRAFT' },
  { day: 20, title: "Follow-up Automation", goal: "Move at least 5 leads to the Follow-Up column.", target: 5, metric: 'FOLLOWUP' },
  { day: 27, title: "The 100/Day Push", goal: "Scale up. Your goal is 100 sends. It is just a sorting task now.", target: 100, metric: 'SENT_TODAY' },
  { day: 30, title: "The Review", goal: "Review your total volume and conversion rate.", target: 0, metric: 'NONE' }
];

const getDayGuide = (currentDay) => {
  let guide = DAY_GUIDES[0];
  for (let g of DAY_GUIDES) {
    if (g.day <= currentDay) guide = g;
  }
  return guide;
};

// --- Components ---

export default function App() {
  const [day, setDay] = useState(1);
  const [showOverview, setShowOverview] = useState(true);
  const [leads, setLeads] = useState([]);
  const [focusMode, setFocusMode] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [dailySends, setDailySends] = useState(0);

  const guide = getDayGuide(day);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const handleAddLead = () => {
    const newLead = {
      id: generateId(),
      name: 'New Lead',
      company: '',
      notes: '',
      draft: '',
      stage: STAGES.IDEA,
      createdAtDay: day
    };
    setLeads([...leads, newLead]);
    setEditingLead(newLead);
  };

  const handleUpdateLead = (updatedLead) => {
    setLeads(leads.map(l => l.id === updatedLead.id ? updatedLead : l));
    setEditingLead(null);
  };

  const handleMoveStage = (leadId, newStage) => {
    setLeads(leads.map(l => {
      if (l.id === leadId) {
        if (newStage === STAGES.SENT && l.stage !== STAGES.SENT) {
          setDailySends(prev => prev + 1);
        }
        return { ...l, stage: newStage };
      }
      return l;
    }));
  };

  const handleDeleteLead = (leadId) => {
    setLeads(leads.filter(l => l.id !== leadId));
    setEditingLead(null);
  };

  const advanceDay = () => {
    if (day < 30) {
      setDay(day + 1);
      setDailySends(0);
    }
  };

  const progressMetrics = useMemo(() => {
    let current = 0;
    if (guide.metric === 'IDEA') current = leads.length;
    else if (guide.metric === 'ENRICH') current = leads.filter(l => l.company || l.notes).length;
    else if (guide.metric === 'DRAFT') current = leads.filter(l => l.draft).length;
    else if (guide.metric === 'SENT') current = leads.filter(l => l.stage === STAGES.SENT).length;
    else if (guide.metric === 'FOLLOWUP') current = leads.filter(l => l.stage === STAGES.FOLLOWUP).length;
    else if (guide.metric === 'SENT_TODAY') current = dailySends;

    return {
      current,
      target: guide.target,
      percent: guide.target > 0 ? Math.min(100, Math.round((current / guide.target) * 100)) : 100
    };
  }, [leads, guide, dailySends]);

  const getFocusLead = () => {
    const needsEnrichment = leads.find(l => l.stage === STAGES.IDEA);
    if (needsEnrichment) return { lead: needsEnrichment, action: 'Enrich this lead with details.' };

    const needsDraft = leads.find(l => l.stage === STAGES.ENRICH && !l.draft);
    if (needsDraft) return { lead: needsDraft, action: 'Draft a simple hook for this lead.' };

    const needsSending = leads.find(l => l.stage === STAGES.ENRICH && l.draft);
    if (needsSending) return { lead: needsSending, action: 'Send your message and mark as Contacted.' };

    return null;
  };

  const focusItem = getFocusLead();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500/30 flex flex-col">

      <header className="border-b border-slate-800 bg-slate-950/50 p-4 sticky top-0 z-10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {showOverview ? (
              <>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xl border border-indigo-500/30">
                  <Map size={20} />
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight">30-Day Roadmap</h1>
                  <p className="text-sm text-slate-400">Select a day to begin</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xl border border-indigo-500/30">
                  {day}
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Day {day}: {guide.title}</h1>
                  <p className="text-sm text-slate-400">{guide.goal}</p>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            {guide.target > 0 && !showOverview && (
              <div className="flex flex-col items-end hidden md:flex">
                <span className="text-xs font-medium text-slate-400 mb-1">
                  Daily Goal: {progressMetrics.current} / {progressMetrics.target}
                </span>
                <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-500 ease-out"
                    style={{ width: `${progressMetrics.percent}%` }}
                  />
                </div>
              </div>
            )}

            <button
              onClick={() => setShowOverview(!showOverview)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-lg font-medium text-sm transition-colors"
            >
              <Map size={16} />
              {showOverview ? 'Back to Board' : 'Overview'}
            </button>

            {!showOverview && (
              <button
                onClick={() => setFocusMode(!focusMode)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${focusMode ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
              >
                {focusMode ? <EyeOff size={16} /> : <Eye size={16} />}
                {focusMode ? 'Exit Focus Mode' : 'Focus Mode'}
              </button>
            )}

            {!showOverview && (
              <button
                onClick={advanceDay}
                disabled={day >= 30}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Day <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex relative">

        {showOverview ? (
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-slate-900 absolute inset-0 z-20">
            <div className="max-w-7xl mx-auto">
              <div className="mb-8 text-center mt-4">
                <h2 className="text-3xl font-bold mb-4">Your 30-Day Roadmap</h2>
                <p className="text-slate-400 max-w-2xl mx-auto">Skip ahead or review past days. Your leads and board remain intact as you travel through time.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pb-12">
                {Array.from({ length: 30 }, (_, i) => i + 1).map(d => {
                  const g = getDayGuide(d);
                  const isCurrent = d === day;
                  return (
                    <button
                      key={d}
                      onClick={() => {
                        setDay(d);
                        setShowOverview(false);
                        setDailySends(0);
                      }}
                      className={`p-5 rounded-xl text-left border transition-all flex flex-col h-full ${isCurrent ? 'bg-indigo-600/20 border-indigo-500 shadow-lg shadow-indigo-500/20' : 'bg-slate-800 border-slate-700 hover:border-slate-500 hover:bg-slate-750'}`}
                    >
                      <div className="text-2xl font-bold text-slate-200 mb-1">Day {d}</div>
                      <div className="text-sm font-bold text-indigo-400 mb-3">{g.title}</div>
                      <div className="text-xs text-slate-400 mt-auto leading-relaxed">{g.goal}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ) : focusMode ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-900 absolute inset-0 z-20">
            <div className="max-w-md w-full text-center">
              <Zap className="w-12 h-12 text-amber-400 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-2">Zero Distractions</h2>

              {focusItem ? (
                <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl text-left shadow-2xl mt-8">
                  <div className="inline-block px-3 py-1 bg-indigo-500/20 text-indigo-400 text-xs font-bold rounded-full mb-4">
                    Next Action Required
                  </div>
                  <h3 className="text-xl font-bold mb-1">{focusItem.lead.name}</h3>
                  <p className="text-slate-400 text-sm mb-6">{focusItem.lead.company || 'No company set'}</p>

                  <div className="p-4 bg-slate-900 rounded-xl mb-6 border border-slate-800">
                    <p className="text-sm font-medium text-amber-400">{focusItem.action}</p>
                  </div>

                  <button
                    onClick={() => {
                      setEditingLead(focusItem.lead);
                      setFocusMode(false);
                    }}
                    className="w-full py-3 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    Take Action
                  </button>
                </div>
              ) : (
                <div className="p-8 bg-slate-800 rounded-2xl border border-slate-700 mt-8">
                  <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                  <p className="text-lg">Board is clear of immediate actions.</p>
                  <p className="text-slate-400 text-sm mt-2">Add more leads to continue.</p>
                  <button
                    onClick={() => setFocusMode(false)}
                    className="mt-6 px-6 py-2 bg-slate-700 rounded-lg hover:bg-slate-600"
                  >
                    Return to Board
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-x-auto overflow-y-hidden snap-x snap-mandatory flex p-6 gap-6 items-start h-full">

            {Object.values(STAGES).map((stageName) => {
              const stageLeads = leads.filter(l => l.stage === stageName);

              return (
                <div key={stageName} className="flex-shrink-0 w-80 max-h-full flex flex-col snap-center rounded-2xl bg-slate-800/50 border border-slate-700/50">
                  <div className="p-4 border-b border-slate-700/50 flex items-center justify-between sticky top-0 bg-slate-800/80 backdrop-blur-sm rounded-t-2xl z-10">
                    <h3 className="font-semibold text-slate-200 flex items-center gap-2">
                      {stageName === STAGES.IDEA && <Plus size={16} className="text-indigo-400"/>}
                      {stageName === STAGES.ENRICH && <Target size={16} className="text-blue-400"/>}
                      {stageName === STAGES.SENT && <Send size={16} className="text-emerald-400"/>}
                      {stageName === STAGES.FOLLOWUP && <RefreshCw size={16} className="text-amber-400"/>}
                      {stageName === STAGES.OUTCOME && <Trophy size={16} className="text-purple-400"/>}
                      {stageName}
                    </h3>
                    <span className="bg-slate-900 px-2 py-1 rounded text-xs font-bold text-slate-400">
                      {stageLeads.length}
                    </span>
                  </div>

                  <div className="p-3 flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                    {stageName === STAGES.IDEA && (
                      <button
                        onClick={handleAddLead}
                        className="w-full p-4 border-2 border-dashed border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500 hover:bg-slate-800 rounded-xl transition-all flex items-center justify-center gap-2 font-medium"
                      >
                        <Plus size={18} /> Add Lead
                      </button>
                    )}

                    {stageLeads.map(lead => (
                      <div
                        key={lead.id}
                        className="bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700 hover:border-indigo-500/50 transition-colors cursor-pointer group"
                        onClick={() => setEditingLead(lead)}
                      >
                        <div className="font-medium text-slate-100 mb-1">{lead.name}</div>
                        {lead.company && <div className="text-xs text-slate-400 mb-3">{lead.company}</div>}

                        <div className="flex gap-1 mt-4">
                          {stageName === STAGES.IDEA && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleMoveStage(lead.id, STAGES.ENRICH); }}
                              className="text-xs w-full py-1.5 bg-blue-500/20 text-blue-400 rounded hover:bg-blue-500/30 transition font-medium"
                            >
                              Enrich
                            </button>
                          )}
                          {stageName === STAGES.ENRICH && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleMoveStage(lead.id, STAGES.SENT); }}
                              className="text-xs w-full py-1.5 bg-emerald-500/20 text-emerald-400 rounded hover:bg-emerald-500/30 transition font-medium flex justify-center items-center gap-1"
                            >
                              <Send size={12} /> Send
                            </button>
                          )}
                          {stageName === STAGES.SENT && (
                            <>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleMoveStage(lead.id, STAGES.FOLLOWUP); }}
                                className="text-xs flex-1 py-1.5 bg-amber-500/20 text-amber-400 rounded hover:bg-amber-500/30 transition font-medium"
                              >
                                Follow-up
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleMoveStage(lead.id, STAGES.OUTCOME); }}
                                className="text-xs flex-1 py-1.5 bg-purple-500/20 text-purple-400 rounded hover:bg-purple-500/30 transition font-medium"
                              >
                                Log Result
                              </button>
                            </>
                          )}
                          {stageName === STAGES.FOLLOWUP && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleMoveStage(lead.id, STAGES.OUTCOME); }}
                              className="text-xs w-full py-1.5 bg-purple-500/20 text-purple-400 rounded hover:bg-purple-500/30 transition font-medium"
                            >
                              Log Result
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    {stageLeads.length === 0 && stageName !== STAGES.IDEA && (
                      <div className="h-24 flex items-center justify-center text-slate-500 text-sm border border-dashed border-slate-700/50 rounded-xl">
                        Empty
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {editingLead && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
              <h2 className="font-bold flex items-center gap-2">
                <Edit3 size={18} className="text-indigo-400" />
                Edit Lead
              </h2>
              <button onClick={() => setEditingLead(null)} className="text-slate-400 hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Lead Name</label>
                <input
                  type="text"
                  value={editingLead.name}
                  onChange={(e) => setEditingLead({...editingLead, name: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  placeholder="e.g. Jane Doe"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Company / Platform</label>
                <input
                  type="text"
                  value={editingLead.company}
                  onChange={(e) => setEditingLead({...editingLead, company: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  placeholder="e.g. Acme Corp or LinkedIn URL"
                />
              </div>

              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Draft / Hook</label>
                  <button
                    onClick={() => setEditingLead({...editingLead, draft: "Hey [Name], loved your recent post about [Topic]. I help [Audience] achieve [Result] without [Pain Point]. Open to chatting?"})}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    Generate Template
                  </button>
                </div>
                <textarea
                  value={editingLead.draft}
                  onChange={(e) => setEditingLead({...editingLead, draft: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition h-32 resize-none"
                  placeholder="Draft your message here to lower friction later..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Notes</label>
                <textarea
                  value={editingLead.notes}
                  onChange={(e) => setEditingLead({...editingLead, notes: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition h-20 resize-none"
                  placeholder="Context, pain points, personal connections..."
                />
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Stage</label>
                  <select
                    value={editingLead.stage}
                    onChange={(e) => setEditingLead({...editingLead, stage: e.target.value})}
                    className="bg-slate-800 border border-slate-700 rounded py-1 px-2 text-sm focus:outline-none"
                  >
                    {Object.values(STAGES).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <button
                  onClick={() => handleDeleteLead(editingLead.id)}
                  className="text-red-400 hover:text-red-300 text-sm font-medium"
                >
                  Delete Lead
                </button>
              </div>
            </div>

            <div className="p-4 bg-slate-800/80 border-t border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setEditingLead(null)}
                className="px-4 py-2 rounded-lg font-medium text-slate-300 hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdateLead(editingLead)}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition"
              >
                Save Lead
              </button>
            </div>

          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(79, 70, 229, 0.3);
          border-radius: 20px;
        }
      `}} />
    </div>
  );
}
