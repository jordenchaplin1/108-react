import { useState } from 'react';
import './task-manager-lab.css';

const sampleTasks = [
    { id: 'learn-components', title: 'Learn components', completed: true },
    { id: 'practice-state', title: 'Practice state', completed: false },
    { id: 'build-something', title: 'Build something small', completed: false },
];

function TaskItem({ task, onToggle, onDelete }) {
    return (
        <li className="task-row" data-task-id={task.id}>
            <label className="task-label">
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggle(task.id)}
                />
                <span className={task.completed ? 'task-title is-completed' : 'task-title'}>
                    {task.title}
                </span>
            </label>
            <button
                className="delete-button"
                type="button"
                onClick={() => onDelete(task.id)}
                aria-label={`Delete task: ${task.title}`}
            >
                Delete
            </button>
        </li>
    );
}

export default function App() {
    const [tasks, setTasks] = useState(sampleTasks);
    const [newTitle, setNewTitle] = useState('');
    const [filter, setFilter] = useState('all');
    const [view, setView] = useState('components');
    const [selectedId, setSelectedId] = useState(null);
    const [lastAction, setLastAction] = useState(null);

    const selectedTask = tasks.find(task => task.id === selectedId);
    const remainingCount = tasks.filter(task => !task.completed).length;
    const visibleTasks = tasks.filter(task => {
        if (filter === 'active') return !task.completed;
        if (filter === 'completed') return task.completed;
        return true;
    });
    const showBoundaries = view !== 'app';

    function handleAddTask(event) {
        event.preventDefault();
        const title = newTitle.trim();
        if (!title) return;
        const newTask = { id: crypto.randomUUID(), title, completed: false };
        setTasks(previousTasks => [...previousTasks, newTask]);
        setNewTitle('');
        setLastAction({ type: 'add', title, id: newTask.id });
    }

    function handleToggleTask(taskId) {
        const task = tasks.find(item => item.id === taskId);
        setTasks(previousTasks => previousTasks.map(item => (
            item.id === taskId ? { ...item, completed: !item.completed } : item
        )));
        setSelectedId(taskId);
        setLastAction({ type: 'toggle', title: task.title, id: taskId, completed: !task.completed });
    }

    function handleDeleteTask(taskId) {
        const task = tasks.find(item => item.id === taskId);
        setTasks(previousTasks => previousTasks.filter(item => item.id !== taskId));
        if (selectedId === taskId) setSelectedId(null);
        setLastAction({ type: 'delete', title: task.title, id: taskId });
    }

    function resetExample() {
        setTasks(sampleTasks);
        setNewTitle('');
        setFilter('all');
        setSelectedId(null);
        setLastAction(null);
    }

    function selectTaskFromPreview(event) {
        if (!showBoundaries) return;
        if (event.target.closest('button, input, label')) return;
        const row = event.target.closest('[data-task-id]');
        setSelectedId(row ? row.dataset.taskId : null);
    }

    return (
        <div className={`lab view-${view}`}>
            <header className="lab-header">
                <a className="lab-brand" href="./task-manager-lab.html">REACT <span>/ COMPONENT LAB</span></a>
                <button className="reset-button" type="button" onClick={resetExample}>Reset example</button>
            </header>

            <main className="lab-main">
                <section className="lesson-heading" aria-labelledby="lesson-title">
                    <div>
                        <p className="eyebrow">FROM THE SCREEN TO THE CODE</p>
                        <h1 id="lesson-title">One app. Reusable pieces.</h1>
                        <p className="intro">Start with the finished interface. Then find the components, follow the props, and watch state change.</p>
                    </div>
                    <div className="view-control" role="group" aria-label="Teaching view">
                        {[
                            ['app', 'Finished app'],
                            ['components', 'Components'],
                            ['props', 'Props'],
                            ['state', 'State & events'],
                        ].map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={view === value}
                                onClick={() => {
                                    setView(value);
                                    if (value === 'props' && !selectedTask && tasks.length) setSelectedId(tasks[0].id);
                                    if (value === 'state') setSelectedId(null);
                                }}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </section>

                <div className="workspace">
                    <section className="preview-region" aria-label="Working task manager">
                        <div className="region-title"><span>01 / THE INTERFACE</span><span className="live-indicator">LIVE REACT</span></div>
                        {showBoundaries && (
                            <div className="boundary-key"><span className="key-app">App: the whole interface</span><span className="key-item">TaskItem: one repeated row</span></div>
                        )}
                        <div className={`app-boundary ${selectedId === null && showBoundaries ? 'selected-app' : ''}`} onClick={selectTaskFromPreview}>
                            {showBoundaries && <button className="boundary-tag app-tag" type="button" onClick={() => setSelectedId(null)} aria-pressed={selectedId === null}>&lt;App /&gt;</button>}
                            <div className="task-app">
                                <div className="task-app-heading"><p className="app-caption">YOUR DAILY LIST</p><h2>Task Manager</h2></div>
                                <form className="task-form" onSubmit={handleAddTask}>
                                    <label htmlFor="new-task">New task</label>
                                    <div className="task-entry">
                                        <input
                                            id="new-task"
                                            type="text"
                                            value={newTitle}
                                            onChange={event => setNewTitle(event.target.value)}
                                            placeholder="What needs to get done?"
                                            maxLength={200}
                                            required
                                        />
                                        <button className="add-button" type="submit" disabled={!newTitle.trim()}>Add task</button>
                                    </div>
                                </form>
                                <div className="task-toolbar">
                                    <p role="status"><strong>{remainingCount}</strong> remaining</p>
                                    <label htmlFor="task-filter">Show</label>
                                    <select id="task-filter" value={filter} onChange={event => setFilter(event.target.value)}>
                                        <option value="all">All</option>
                                        <option value="active">Active</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                                {visibleTasks.length === 0 ? <p className="empty-message">No tasks in this view.</p> : (
                                    <ul className="task-list">
                                        {visibleTasks.map(task => (
                                            <TaskItem key={task.id} task={task} onToggle={handleToggleTask} onDelete={handleDeleteTask} />
                                        ))}
                                    </ul>
                                )}
                                {showBoundaries && visibleTasks.length > 0 && (
                                    <div className="row-selectors" role="group" aria-label="Inspect a task component">
                                        {visibleTasks.map((task, index) => (
                                            <button key={task.id} type="button" aria-pressed={selectedId === task.id} onClick={() => setSelectedId(task.id)}>
                                                Inspect row {index + 1}<span className="visually-hidden">: {task.title}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        {showBoundaries && <p className="preview-note">The green boundary contains the whole app. Each coral boundary is one instance of the same TaskItem component.</p>}
                    </section>

                    <aside className="inspector" aria-label="Component explanation">
                        <div className="region-title"><span>02 / {view === 'app' ? 'THE BIG PICTURE' : view === 'components' ? 'COMPONENT MAP' : view === 'props' ? 'FOLLOW THE DATA' : 'FOLLOW THE UPDATE'}</span></div>

                        {view === 'app' && (
                            <div className="inspector-content">
                                <p className="inspector-kicker">USE IT FIRST</p><h2>A small, complete application.</h2>
                                <p>Add a task, check it off, delete it, or change the filter. Every control updates this working React app.</p>
                                <div className="concept-line"><b>One interface</b><span>Form, count, filter, and task rows.</span></div>
                                <div className="concept-line"><b>Two component definitions</b><span>App and TaskItem, just like the class guide.</span></div>
                                <div className="concept-line"><b>Many component instances</b><span>One App, plus one TaskItem for every visible task.</span></div>
                                <p className="instructor-prompt">Ask: Which part of this screen repeats?</p>
                            </div>
                        )}

                        {view === 'components' && (
                            <div className="inspector-content">
                                <p className="inspector-kicker">SELECT A BOUNDARY OR A TREE NODE</p>
                                <h2>{selectedTask ? 'One row is one component instance.' : 'App contains the whole interface.'}</h2>
                                <div className="component-tree" aria-label="Component tree">
                                    <button type="button" className={`tree-app ${selectedId === null ? 'is-selected' : ''}`} onClick={() => setSelectedId(null)} aria-pressed={selectedId === null}><code>&lt;App /&gt;</code><span>parent</span></button>
                                    <div className="tree-children">
                                        {visibleTasks.map((task, index) => (
                                            <button key={task.id} className={`tree-item ${selectedId === task.id ? 'is-selected' : ''}`} type="button" onClick={() => setSelectedId(task.id)} aria-pressed={selectedId === task.id}>
                                                <code>&lt;TaskItem /&gt;</code><span>row {index + 1}: {task.title}</span>
                                            </button>
                                        ))}
                                        {visibleTasks.length === 0 && <p>No TaskItem instances in the current view.</p>}
                                    </div>
                                </div>
                                {selectedTask ? (
                                    <><p><strong>{selectedTask.title}</strong> uses the same TaskItem function as the other rows. Its props supply different data.</p><pre><code>{`function TaskItem({ task, onToggle, onDelete }) {\n  return (\n    <li>\n      <label>\n        <input type="checkbox" ... />\n        <span>{task.title}</span>\n      </label>\n      <button>Delete</button>\n    </li>\n  );\n}`}</code></pre><p className="code-note">Markup sketch: event wiring is shown in Props and State &amp; events.</p></>
                                ) : (
                                    <><p>App owns the task data and renders the form, toolbar, and list. It creates a TaskItem for each visible task.</p><pre><code>{`visibleTasks.map(task => (\n  <TaskItem\n    key={task.id}\n    task={task}\n    onToggle={handleToggleTask}\n    onDelete={handleDeleteTask}\n  />\n))`}</code></pre></>
                                )}
                                <div className="important-note"><b>Not every HTML element is a React component.</b><p>The heading, form, input, label, list, and button are ordinary HTML elements here. We chose to group each repeated row into TaskItem. We could extract more components later, but do not need to.</p></div>
                            </div>
                        )}

                        {view === 'props' && (
                            <div className="inspector-content">
                                <p className="inspector-kicker">PARENT TO CHILD</p><h2>Same component. Different inputs.</h2>
                                <p>Select a row to inspect the actual values App passes into its TaskItem.</p>
                                <div className="data-direction"><code>App</code><span aria-hidden="true">&darr;</span><span>props</span><span aria-hidden="true">&darr;</span><code>TaskItem</code></div>
                                {selectedTask ? (
                                    <>
                                        <div className="selected-task-title">Selected: <strong>{selectedTask.title}</strong>{!visibleTasks.some(task => task.id === selectedId) && <span> (hidden by filter)</span>}</div>
                                        <pre className="props-code"><code>{JSON.stringify({ task: selectedTask }, null, 2)}</code></pre>
                                        <dl className="prop-functions"><div><dt>onToggle</dt><dd>handleToggleTask</dd></div><div><dt>onDelete</dt><dd>handleDeleteTask</dd></div></dl>
                                        <p className="code-note">The object above is live data. The two callback props are functions, not strings.</p>
                                        <div className="concept-line"><b>The parent supplies it.</b><span><code>task=&#123;task&#125;</code> passes the current object.</span></div>
                                        <div className="concept-line"><b>The child reads it.</b><span><code>&#123;task.title&#125;</code> displays the title.</span></div>
                                        <div className="concept-line"><b>The child does not mutate it.</b><span>It calls a callback when the user acts.</span></div>
                                    </>
                                ) : <p className="empty-message">Add a task or select an existing row to see its props.</p>}
                                <div className="important-note"><b>Props are not a second copy of state.</b><p>App owns the data. A TaskItem receives it as read-only input. The special key helps React identify rows; it is not a normal TaskItem prop.</p></div>
                            </div>
                        )}

                        {view === 'state' && (
                            <div className="inspector-content">
                                <p className="inspector-kicker">THE PARENT REMEMBERS</p><h2>State lives in App.</h2>
                                <p>Type in the form or toggle a checkbox. Watch the live values and the update path below.</p>
                                <pre className="state-code"><code>{JSON.stringify({ newTitle, filter, tasks }, null, 2)}</code></pre>
                                <div className="derived-value"><span>Derived, not separate state</span><strong>remainingCount = {remainingCount}</strong></div>
                                <p className="code-note">These are the three task-manager state values. The lab's inspection controls have their own teaching-only state.</p>
                                <h3>One user action, step by step</h3>
                                {lastAction ? (
                                    <ol className="event-trace" aria-label="Latest task action">
                                        <li><b>{lastAction.type === 'add' ? 'The form submits' : lastAction.type === 'toggle' ? 'TaskItem calls onToggle(id)' : 'TaskItem calls onDelete(id)'}</b><span>{lastAction.title}</span></li>
                                        <li><b>App handles the request</b><span>{lastAction.type === 'add' ? 'handleAddTask creates a new task.' : `${lastAction.type === 'toggle' ? 'handleToggleTask' : 'handleDeleteTask'} receives the task ID.`}</span></li>
                                        <li><b>setTasks queues new state</b><span>{lastAction.type === 'add' ? 'Spread creates a new array with the task.' : lastAction.type === 'toggle' ? `map replaces the object: completed = ${lastAction.completed}.` : 'filter creates an array without that ID.'}</span></li>
                                        <li><b>React renders; the DOM updates</b><span>Rows, props, and the remaining count reflect the new data.</span></li>
                                    </ol>
                                ) : <p className="trace-placeholder">Toggle a checkbox to trace a child-to-parent request.</p>}
                                <div className="important-note"><b>Data down. Requests up.</b><p>The child calls a function passed through props. It does not reach into the parent or directly change the parent's state.</p></div>
                            </div>
                        )}
                    </aside>
                </div>

                <section className="lesson-summary" aria-label="Three ideas to remember">
                    <div><span>01</span><h2>Component</h2><p>A reusable piece of UI. TaskItem describes one row.</p></div>
                    <div><span>02</span><h2>Props</h2><p>Inputs to that piece. Each row receives its own task and callbacks.</p></div>
                    <div><span>03</span><h2>State</h2><p>Data the owner remembers. App stores and updates the task list.</p></div>
                </section>
            </main>
            <footer className="lab-footer"><span>FSDI / React foundations</span><span>Classroom model: App + TaskItem. Refresh resets the example.</span></footer>
            {showBoundaries && <style>{selectedTask ? `[data-task-id="${selectedTask.id}"] { outline: 3px solid #bd4d3e; outline-offset: 3px; background: #fff3ec; }` : ''}</style>}
        </div>
    );
}
