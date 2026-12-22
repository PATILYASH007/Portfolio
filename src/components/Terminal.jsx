import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Plus, X } from "lucide-react";

const HOME = "/home/yash";
const commandNames = [
    "alias", "awk", "basename", "cat", "cd", "chmod", "clear", "cp", "cut", "date", "df",
    "dirname", "du", "echo", "env", "file", "find", "free", "grep", "head", "help",
    "history", "hostname", "id", "ls", "man", "mkdir", "mv", "printenv", "printf",
    "pwd", "realpath", "rm", "rmdir", "sort", "stat", "tail", "test", "touch",
    "sed", "tree", "tr", "true", "uname", "uniq", "uptime", "whoami", "wc", "which",
];
let nextWindowNumber = 1;
let sharedFilesystem = null;
const filesystemSubscribers = new Set();

const subscribeFilesystem = (listener) => {
    filesystemSubscribers.add(listener);
    return () => filesystemSubscribers.delete(listener);
};

const readSharedFilesystem = (skills) => {
    if (!sharedFilesystem) sharedFilesystem = createFilesystem(skills);
    return sharedFilesystem;
};

const publishFilesystem = (filesystem) => {
    sharedFilesystem = filesystem;
    filesystemSubscribers.forEach((listener) => listener());
};

const parentPath = (path) => {
    if (path === "/") return null;
    const separator = path.lastIndexOf("/");
    return separator === 0 ? "/" : path.slice(0, separator);
};

const baseName = (path) => path === "/" ? "/" : path.slice(path.lastIndexOf("/") + 1);

const normalizePath = (value, cwd) => {
    const initial = value.startsWith("/") ? [] : cwd.split("/").filter(Boolean);
    for (const part of value.split("/")) {
        if (!part || part === ".") continue;
        if (part === "..") initial.pop();
        else initial.push(part);
    }
    return `/${initial.join("/")}`;
};

const displayPath = (path) => path === HOME ? "~" : path.startsWith(`${HOME}/`) ? `~${path.slice(HOME.length)}` : path;

const createFilesystem = (skills) => {
    const filesystem = {};
    const directories = [
        "/", "/bin", "/dev", "/etc", "/home", HOME, `${HOME}/Desktop`, `${HOME}/Documents`,
        `${HOME}/Downloads`, `${HOME}/Projects`, `${HOME}/skills`, "/tmp", "/usr",
        "/usr/bin", "/var", "/var/log",
    ];
    directories.forEach((path) => {
        filesystem[path] = { type: "directory", mode: "drwxr-xr-x", content: "" };
    });

    const addFile = (path, content, mode = "-rw-r--r--") => {
        filesystem[path] = { type: "file", mode, content };
    };
    const skillFiles = skills.map(([category, ...items]) => ({
        name: `${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`,
        content: `${category}\n${items.join(", ")}\n`,
    }));
    skillFiles.forEach((file) => addFile(`${HOME}/skills/${file.name}`, file.content));
    addFile(`${HOME}/README.md`, "Yash Dargonda Patil — software developer portfolio.\nTry `help` to explore this simulated shell.\n");
    addFile(`${HOME}/skills/README.txt`, skills.map(([category, ...items]) => `${category}: ${items.join(", ")}`).join("\n"));
    addFile(`${HOME}/Projects/portfolio.txt`, "A macOS-inspired interactive portfolio built with React and Vite.\n");
    addFile(`${HOME}/Documents/resume-info.txt`, "Resume PDF: /files/resume.pdf\n");
    addFile(`${HOME}/.bashrc`, "export USER=yash\nexport HOME=/home/yash\n");
    addFile("/etc/hostname", "portfolio\n");
    addFile("/etc/os-release", 'NAME="Ubuntu (Portfolio Simulator)"\nVERSION="24.04 LTS"\nID=ubuntu\n');
    addFile("/var/log/portfolio.log", "Portfolio shell simulator started.\n");
    addFile("/bin/README.txt", "Commands are simulated by the portfolio terminal.\n");
    return filesystem;
};

const createSession = (id, skills) => {
    const skillSummary = skills
        .map(([category, ...items]) => `${category.padEnd(22)} ${items.join(" · ")}`)
        .join("\n");
    return {
        id,
        cwd: HOME,
        previousCwd: HOME,
        environment: { HOME, USER: "yash", SHELL: "/bin/bash", HOSTNAME: "portfolio", PWD: HOME },
        commandHistory: [],
        lines: [
            { kind: "system", text: "Ubuntu-style portfolio shell — isolated virtual filesystem." },
            { kind: "system", text: "Commands run only in this browser simulation; host and network access are disabled." },
            { kind: "command", cwd: HOME, text: "ls skills" },
            { kind: "output", text: skillSummary },
            { kind: "output", text: "Type help to see available commands." },
        ],
    };
};

const tokenize = (input) => {
    const tokens = [];
    let token = "";
    let quote = "";
    let started = false;
    let escaped = false;
    const operators = ["&&", "||", ">>", ";", "|", ">"];

    for (let index = 0; index < input.length; index += 1) {
        const character = input[index];
        if (escaped) {
            token += character;
            started = true;
            escaped = false;
            continue;
        }
        if (character === "\\" && quote !== "'") {
            const nextCharacter = input[index + 1];
            if (quote === "\"" && nextCharacter && !["\"", "\\", "$", "`"].includes(nextCharacter)) {
                token += character;
                started = true;
                continue;
            }
            escaped = true;
            started = true;
            continue;
        }
        if (quote) {
            if (character === quote) quote = "";
            else token += character;
            continue;
        }
        if (character === "'" || character === "\"") {
            quote = character;
            started = true;
            continue;
        }
        if (/\s/.test(character)) {
            if (started) tokens.push(token);
            token = "";
            started = false;
            continue;
        }
        const operator = operators.find((candidate) => input.startsWith(candidate, index));
        if (operator) {
            if (started) tokens.push(token);
            tokens.push(operator);
            token = "";
            started = false;
            index += operator.length - 1;
            continue;
        }
        token += character;
        started = true;
    }

    if (escaped) token += "\\";
    if (quote) return { error: "bash: syntax error: unclosed quote" };
    if (started) tokens.push(token);
    return { tokens };
};

const groupCommands = (tokens) => {
    const groups = [];
    let pipeline = [];
    let stage = [];
    let connector = ";";

    for (const token of tokens) {
        if (token === "|") {
            if (stage.length) pipeline.push(stage);
            stage = [];
        } else if (token === ";" || token === "&&" || token === "||") {
            if (stage.length) pipeline.push(stage);
            if (pipeline.length) groups.push({ connector, pipeline });
            pipeline = [];
            stage = [];
            connector = token;
        } else {
            stage.push(token);
        }
    }
    if (stage.length) pipeline.push(stage);
    if (pipeline.length) groups.push({ connector, pipeline });
    return groups;
};

const expandToken = (token, session) => {
    const expanded = token.replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, (_, name) => session.environment[name] || "");
    if (expanded === "~") return session.environment.HOME;
    if (expanded.startsWith("~/")) return `${session.environment.HOME}${expanded.slice(1)}`;
    return expanded;
};

const listChildren = (filesystem, path, includeHidden = false) => Object.keys(filesystem)
    .filter((child) => parentPath(child) === path)
    .filter((child) => includeHidden || !baseName(child).startsWith("."))
    .sort((left, right) => {
        const leftDirectory = filesystem[left].type === "directory";
        const rightDirectory = filesystem[right].type === "directory";
        if (leftDirectory !== rightDirectory) return leftDirectory ? -1 : 1;
        return baseName(left).localeCompare(baseName(right));
    });

const lineCount = (text) => text ? text.split(/\r?\n/).length - (text.endsWith("\n") ? 1 : 0) : 0;
const wordCount = (text) => (text.trim().match(/\S+/g) || []).length;

const commandError = (text) => ({ ok: false, output: text, kind: "error" });
const commandOutput = (text = "", ok = true) => ({ ok, output: text, kind: "output" });

const writeVirtualFile = (session, path, content, append = false) => {
    const parent = parentPath(path);
    if (session.filesystem[path]?.type === "directory") return commandError(`${path}: Is a directory`);
    if (!session.filesystem[parent] || session.filesystem[parent].type !== "directory") {
        return commandError(`${parent}: No such directory`);
    }
    const oldFile = session.filesystem[path];
    session.filesystem[path] = {
        type: "file",
        mode: oldFile?.mode || "-rw-r--r--",
        content: append && oldFile?.type === "file" ? oldFile.content + content : content,
    };
    return commandOutput();
};

const getTextFiles = (session, paths) => {
    const texts = [];
    for (const value of paths) {
        const path = normalizePath(value, session.cwd);
        const file = session.filesystem[path];
        if (!file) return commandError(`cat: ${value}: No such file or directory`);
        if (file.type === "directory") return commandError(`cat: ${value}: Is a directory`);
        texts.push(file.content);
    }
    return commandOutput(texts.join(""));
};

const optionArgs = (args) => {
    const options = new Set();
    const values = [];
    for (const arg of args) {
        if (arg.startsWith("-") && arg.length > 1) {
            arg.slice(1).split("").forEach((option) => options.add(option));
        } else {
            values.push(arg);
        }
    }
    return { options, values };
};

const runCommand = (rawTokens, session, stdin) => {
    const tokens = rawTokens.map((token) => expandToken(token, session));
    const [command, ...args] = tokens;
    if (!command) return commandOutput();

    if (command === "help" || command === "man") {
        if (command === "man" && args[0] && !commandNames.includes(args[0])) {
            return commandError(`No manual entry for ${args[0]}`);
        }
        return commandOutput(
            "Available: " + commandNames.join("  ") +
            "\nFiles: pwd, ls, cd, cat, less, head, tail, wc, grep, find, tree, stat, file" +
            "\nChanges: mkdir, touch, cp, mv, rm, rmdir, chmod, echo, printf, export" +
            "\nPipes and redirection: |, ;, &&, ||, >, >>" +
            "\nShortcuts: ll (ls -la), la (ls -a), cls (clear)" +
            "\nThis is a safe browser simulator. Host commands, sudo, package installs, and network access are disabled.",
        );
    }
    if (command === "clear" || command === "cls") return { ...commandOutput(), clear: true };
    if (command === "pwd") return commandOutput(session.cwd);
    if (command === "whoami") return commandOutput(session.environment.USER);
    if (command === "hostname") return commandOutput(session.environment.HOSTNAME);
    if (command === "uname") {
        return commandOutput(args.includes("-a")
            ? "Linux portfolio 6.8.0-portfolio #1 SMP x86_64 GNU/Linux"
            : "Linux");
    }
    if (command === "date") return commandOutput(new Date().toString());
    if (command === "id") return commandOutput("uid=1000(yash) gid=1000(yash) groups=1000(yash)");
    if (command === "groups") return commandOutput("yash");
    if (command === "true") return commandOutput();
    if (command === "false") return commandOutput("", false);
    if (command === "exit") return commandOutput("Use the red window control to close this terminal.");
    if (command === "sudo") return commandError("sudo: elevated host access is disabled in this browser-only simulator");
    if (["apt", "apt-get", "systemctl", "reboot", "shutdown", "kill", "killall", "curl", "wget", "ssh", "scp", "ping", "nmap"].includes(command)) {
        return commandError(`${command}: unavailable in the safe portfolio shell`);
    }
    if (command === "cd") {
        const target = normalizePath(args[0] === "-" ? session.previousCwd : args[0] || session.environment.HOME, session.cwd);
        if (!session.filesystem[target]) return commandError(`bash: cd: ${args[0] || target}: No such file or directory`);
        if (session.filesystem[target].type !== "directory") return commandError(`bash: cd: ${args[0]}: Not a directory`);
        session.previousCwd = session.cwd;
        session.cwd = target;
        session.environment.PWD = target;
        return commandOutput(args[0] === "-" ? target : "");
    }
    if (command === "ls" || command === "ll" || command === "la") {
        const parsed = optionArgs(command === "ll" ? ["-la", ...args] : command === "la" ? ["-a", ...args] : args);
        const includeHidden = parsed.options.has("a");
        const longFormat = parsed.options.has("l");
        const targets = parsed.values.length ? parsed.values : [session.cwd];
        const sections = [];
        for (const value of targets) {
            const path = normalizePath(value, session.cwd);
            const node = session.filesystem[path];
            if (!node) return commandError(`ls: cannot access '${value}': No such file or directory`);
            if (node.type === "file") {
                sections.push(longFormat ? `${node.mode} 1 yash yash ${node.content.length} ${baseName(path)}` : baseName(path));
                continue;
            }
            const children = listChildren(session.filesystem, path, includeHidden);
            const lines = longFormat
                ? [`total ${children.length}`, ...children.map((child) => {
                    const entry = session.filesystem[child];
                    return `${entry.mode} 1 yash yash ${entry.content.length} ${baseName(child)}`;
                })]
                : children.map((child) => baseName(child));
            sections.push(targets.length > 1 ? `${value}:\n${lines.join("\n")}` : lines.join("  "));
        }
        return commandOutput(sections.join("\n"));
    }
    if (command === "cat" || command === "less" || command === "more") {
        if (!args.length && stdin) return commandOutput(stdin);
        if (!args.length) return commandError(`${command}: missing file operand`);
        return getTextFiles(session, args);
    }
    if (command === "echo" || command === "printf") {
        if (command === "echo") {
            const noNewline = args[0] === "-n";
            const values = noNewline ? args.slice(1) : args;
            return commandOutput(values.join(" ") + (noNewline ? "" : "\n"));
        }
        if (!args.length) return commandOutput("");
        let output = args[0].replace(/\\n/g, "\n").replace(/\\t/g, "\t");
        let index = 1;
        output = output.replace(/%[sdif]/g, () => args[index++] ?? "");
        return commandOutput(output);
    }
    if (command === "printenv" || command === "env") {
        if (args[0]) return commandOutput(session.environment[args[0]] || "", Boolean(session.environment[args[0]]));
        return commandOutput(Object.entries(session.environment).map(([name, value]) => `${name}=${value}`).join("\n"));
    }
    if (command === "export") {
        if (!args.length) return commandOutput(Object.entries(session.environment).map(([name, value]) => `declare -x ${name}="${value}"`).join("\n"));
        for (const assignment of args) {
            const separator = assignment.indexOf("=");
            if (separator <= 0) return commandError(`export: '${assignment}': not a valid identifier`);
            session.environment[assignment.slice(0, separator)] = assignment.slice(separator + 1);
        }
        return commandOutput();
    }
    if (command === "history") {
        return commandOutput(session.commandHistory.map((entry, index) => `${String(index + 1).padStart(4, " ")}  ${entry}`).join("\n"));
    }
    if (command === "which" || command === "whereis") {
        const found = args.filter((name) => commandNames.includes(name) || ["ll", "la", "cls"].includes(name));
        if (!found.length) return commandError(`${command}: no command found`);
        return commandOutput(found.map((name) => `${name}: /usr/bin/${name}`).join("\n"));
    }
    if (command === "mkdir" || command === "touch") {
        const parsed = optionArgs(args);
        if (!parsed.values.length) return commandError(`${command}: missing operand`);
        const parents = parsed.options.has("p");
        for (const value of parsed.values) {
            const path = normalizePath(value, session.cwd);
            if (command === "touch") {
                if (session.filesystem[path]?.type === "directory") return commandError(`touch: '${value}': Is a directory`);
                const parent = parentPath(path);
                if (!session.filesystem[parent] || session.filesystem[parent].type !== "directory") {
                    return commandError(`touch: cannot touch '${value}': No such directory`);
                }
                session.filesystem[path] = { type: "file", mode: session.filesystem[path]?.mode || "-rw-r--r--", content: session.filesystem[path]?.content || "" };
                continue;
            }
            if (session.filesystem[path]) {
                if (parents && session.filesystem[path].type === "directory") continue;
                return commandError(`mkdir: cannot create directory '${value}': File exists`);
            }
            if (parents) {
                const parts = path.split("/").filter(Boolean);
                let current = "";
                for (const part of parts) {
                    current += `/${part}`;
                    if (!session.filesystem[current]) {
                        session.filesystem[current] = { type: "directory", mode: "drwxr-xr-x", content: "" };
                    } else if (session.filesystem[current].type !== "directory") {
                        return commandError(`mkdir: '${current}': Not a directory`);
                    }
                }
            } else {
                const parent = parentPath(path);
                if (!session.filesystem[parent] || session.filesystem[parent].type !== "directory") {
                    return commandError(`mkdir: cannot create directory '${value}': No such directory`);
                }
                session.filesystem[path] = { type: "directory", mode: "drwxr-xr-x", content: "" };
            }
        }
        return commandOutput();
    }
    if (command === "rm" || command === "rmdir") {
        const parsed = optionArgs(args);
        const recursive = parsed.options.has("r") || parsed.options.has("R");
        const force = parsed.options.has("f");
        if (!parsed.values.length) return commandError(`${command}: missing operand`);
        for (const value of parsed.values) {
            const path = normalizePath(value, session.cwd);
            const node = session.filesystem[path];
            if (!node) {
                if (force) continue;
                return commandError(`${command}: cannot remove '${value}': No such file or directory`);
            }
            if (path === "/" || path === "/home" || path === HOME) return commandError(`${command}: refusing to remove protected directory '${path}'`);
            if (command === "rmdir" && node.type !== "directory") return commandError(`rmdir: failed to remove '${value}': Not a directory`);
            const children = Object.keys(session.filesystem).filter((child) => child.startsWith(`${path}/`));
            if (node.type === "directory" && command === "rm" && !recursive) return commandError(`rm: cannot remove '${value}': Is a directory`);
            if (node.type === "directory" && command === "rmdir" && children.length) return commandError(`rmdir: failed to remove '${value}': Directory not empty`);
            delete session.filesystem[path];
            children.forEach((child) => delete session.filesystem[child]);
        }
        if (!session.filesystem[session.cwd]) {
            session.cwd = HOME;
            session.environment.PWD = HOME;
        }
        return commandOutput();
    }
    if (command === "cp" || command === "mv") {
        const parsed = optionArgs(args);
        const recursive = parsed.options.has("r") || parsed.options.has("R");
        if (parsed.values.length !== 2) return commandError(`${command}: expected source and destination`);
        const source = normalizePath(parsed.values[0], session.cwd);
        let destination = normalizePath(parsed.values[1], session.cwd);
        if (command === "mv" && source === destination) return commandOutput();
        const sourceNode = session.filesystem[source];
        if (!sourceNode) return commandError(`${command}: cannot stat '${parsed.values[0]}': No such file or directory`);
        if (sourceNode.type === "directory" && !recursive) return commandError(`${command}: -r not specified; omitting directory '${parsed.values[0]}'`);
        if (session.filesystem[destination]?.type === "directory") destination = `${destination}/${baseName(source)}`;
        const destinationParent = parentPath(destination);
        if (!session.filesystem[destinationParent] || session.filesystem[destinationParent].type !== "directory") {
            return commandError(`${command}: cannot create '${parsed.values[1]}': No such directory`);
        }
        const relatedPaths = [source, ...Object.keys(session.filesystem).filter((path) => path.startsWith(`${source}/`))];
        if (command === "cp") {
            relatedPaths.forEach((path) => {
                const newPath = `${destination}${path.slice(source.length)}`;
                session.filesystem[newPath] = { ...session.filesystem[path] };
            });
        } else {
            if (destination.startsWith(`${source}/`)) return commandError(`mv: cannot move a directory into itself`);
            relatedPaths.forEach((path) => {
                const newPath = `${destination}${path.slice(source.length)}`;
                session.filesystem[newPath] = session.filesystem[path];
            });
            relatedPaths.forEach((path) => delete session.filesystem[path]);
            if (session.cwd === source || session.cwd.startsWith(`${source}/`)) {
                session.cwd = destination + session.cwd.slice(source.length);
                session.environment.PWD = session.cwd;
            }
        }
        return commandOutput();
    }
    if (command === "chmod") {
        const parsed = optionArgs(args);
        if (parsed.values.length !== 2) return commandError("chmod: expected mode and file");
        const path = normalizePath(parsed.values[1], session.cwd);
        if (!session.filesystem[path]) return commandError(`chmod: cannot access '${parsed.values[1]}': No such file or directory`);
        session.filesystem[path].mode = parsed.values[0];
        return commandOutput();
    }
    if (command === "head" || command === "tail") {
        let count = 10;
        let values = args;
        if (values[0] === "-n" && /^\d+$/.test(values[1] || "")) {
            count = Number(values[1]);
            values = values.slice(2);
        } else if (/^-\d+$/.test(values[0] || "")) {
            count = Number(values[0].slice(1));
            values = values.slice(1);
        }
        const result = values.length ? getTextFiles(session, values) : commandOutput(stdin);
        if (!result.ok) return result;
        const lines = result.output.split(/\r?\n/);
        const selected = command === "head" ? lines.slice(0, count) : lines.slice(-count);
        return commandOutput(selected.join("\n"));
    }
    if (command === "wc") {
        const parsed = optionArgs(args);
        const result = parsed.values.length ? getTextFiles(session, parsed.values) : commandOutput(stdin);
        if (!result.ok) return result;
        const counts = [
            parsed.options.has("l") ? lineCount(result.output) : null,
            parsed.options.has("w") ? wordCount(result.output) : null,
            parsed.options.has("c") ? result.output.length : null,
        ].filter((value) => value !== null);
        return commandOutput((counts.length ? counts : [lineCount(result.output), wordCount(result.output), result.output.length]).join(" "));
    }
    if (command === "grep") {
        const parsed = optionArgs(args);
        const pattern = parsed.values[0];
        if (!pattern) return commandError("grep: missing search pattern");
        const textResult = parsed.values.length > 1 ? getTextFiles(session, parsed.values.slice(1)) : commandOutput(stdin);
        if (!textResult.ok) return textResult;
        const needle = parsed.options.has("i") ? pattern.toLowerCase() : pattern;
        const matches = textResult.output.split(/\r?\n/).map((line, index) => ({ line, index }))
            .filter(({ line }) => (parsed.options.has("i") ? line.toLowerCase() : line).includes(needle) !== parsed.options.has("v"))
            .map(({ line, index }) => parsed.options.has("n") ? `${index + 1}:${line}` : line);
        return commandOutput(matches.join("\n"), matches.length > 0);
    }
    if (command === "find") {
        const startPath = normalizePath(args[0] && !args[0].startsWith("-") ? args[0] : ".", session.cwd);
        if (!session.filesystem[startPath]) return commandError(`find: '${args[0]}': No such file or directory`);
        const nameIndex = args.indexOf("-name");
        const pattern = nameIndex >= 0 ? args[nameIndex + 1] : "*";
        if (!pattern) return commandError("find: missing pattern after -name");
        const typeIndex = args.indexOf("-type");
        const requestedType = typeIndex >= 0 ? args[typeIndex + 1] : "";
        const wildcard = new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".")}$`);
        const found = Object.keys(session.filesystem)
            .filter((path) => path === startPath || path.startsWith(`${startPath}/`))
            .filter((path) => wildcard.test(baseName(path)))
            .filter((path) => !requestedType || (requestedType === "d" ? session.filesystem[path].type === "directory" : session.filesystem[path].type === "file"))
            .sort();
        return commandOutput(found.join("\n"));
    }
    if (command === "tree") {
        const path = normalizePath(args[0] || ".", session.cwd);
        if (!session.filesystem[path]) return commandError(`tree: '${args[0]}': No such file or directory`);
        if (session.filesystem[path].type !== "directory") return commandOutput(path);
        const rows = [path];
        const visit = (directory, prefix) => {
            const children = listChildren(session.filesystem, directory, true);
            children.forEach((child, index) => {
                const last = index === children.length - 1;
                rows.push(`${prefix}${last ? "└── " : "├── "}${baseName(child)}`);
                if (session.filesystem[child].type === "directory") visit(child, `${prefix}${last ? "    " : "│   "}`);
            });
        };
        visit(path, "");
        return commandOutput(rows.join("\n"));
    }
    if (command === "stat" || command === "file") {
        if (!args.length) return commandError(`${command}: missing file operand`);
        const rows = [];
        for (const value of args) {
            const path = normalizePath(value, session.cwd);
            const node = session.filesystem[path];
            if (!node) return commandError(`${command}: cannot stat '${value}': No such file or directory`);
            rows.push(command === "stat"
                ? `  File: ${path}\n  Type: ${node.type}\n  Size: ${node.content.length}\n  Mode: ${node.mode}`
                : `${path}: ${node.type === "directory" ? "directory" : "ASCII text"}`);
        }
        return commandOutput(rows.join("\n"));
    }
    if (command === "sort" || command === "uniq") {
        const result = args.length ? getTextFiles(session, args) : commandOutput(stdin);
        if (!result.ok) return result;
        const lines = result.output.split(/\r?\n/).filter((line, index, list) => index < list.length - 1 || line);
        const sorted = command === "sort" ? lines.sort((a, b) => a.localeCompare(b)) : lines.filter((line, index) => index === 0 || line !== lines[index - 1]);
        return commandOutput(sorted.join("\n"));
    }
    if (command === "cut") {
        let delimiter = "\t";
        let fieldSpec = "1";
        const files = [];
        for (let index = 0; index < args.length; index += 1) {
            if (args[index] === "-d") delimiter = args[++index] || delimiter;
            else if (args[index].startsWith("-d")) delimiter = args[index].slice(2);
            else if (args[index] === "-f") fieldSpec = args[++index] || fieldSpec;
            else if (args[index].startsWith("-f")) fieldSpec = args[index].slice(2);
            else files.push(args[index]);
        }
        const fields = fieldSpec.split(",").map((field) => Number(field) - 1);
        const result = files.length ? getTextFiles(session, files) : commandOutput(stdin);
        if (!result.ok) return result;
        return commandOutput(result.output.split(/\r?\n/).map((line) => line.split(delimiter).filter((_, index) => fields.includes(index)).join(delimiter)).join("\n"));
    }
    if (command === "tr") {
        if (args.length < 2) return commandError("tr: expected source and destination characters");
        const expandSet = (value) => {
            const characters = [];
            for (let index = 0; index < value.length; index += 1) {
                if (value[index + 1] === "-" && value[index + 2]) {
                    const start = value.charCodeAt(index);
                    const end = value.charCodeAt(index + 2);
                    if (end >= start && end - start <= 256) {
                        for (let code = start; code <= end; code += 1) characters.push(String.fromCharCode(code));
                        index += 2;
                        continue;
                    }
                }
                characters.push(value[index]);
            }
            return characters;
        };
        if (args[0] === "-d") {
            const deleted = new Set(expandSet(args[1]));
            return commandOutput(stdin.split("").filter((character) => !deleted.has(character)).join(""));
        }
        const source = expandSet(args[0]);
        const destination = expandSet(args[1]);
        return commandOutput(stdin.replace(/[\s\S]/g, (character) => {
            const at = source.indexOf(character);
            return at < 0 ? character : destination[Math.min(at, destination.length - 1)] || "";
        }));
    }
    if (command === "sed") {
        let expression = "";
        const files = [];
        args.forEach((arg) => {
            if (!expression && !arg.startsWith("-")) expression = arg;
            else if (!arg.startsWith("-")) files.push(arg);
        });
        const parts = expression.split("/");
        if (parts[0] !== "s" || parts.length < 3 || !parts[1]) {
            return commandError("sed: this shell supports simple sed s/from/to/[g] substitutions");
        }
        const result = files.length ? getTextFiles(session, files) : commandOutput(stdin);
        if (!result.ok) return result;
        const from = parts[1];
        const to = parts[2];
        const global = parts[3]?.includes("g");
        const output = result.output.split(/\r?\n/).map((line) =>
            global ? line.split(from).join(to) : line.replace(from, to),
        ).join("\n");
        return commandOutput(output);
    }
    if (command === "awk") {
        let separator = "";
        let program = "";
        const files = [];
        for (let index = 0; index < args.length; index += 1) {
            if (args[index] === "-F") separator = args[++index] || "";
            else if (args[index].startsWith("-F")) separator = args[index].slice(2);
            else if (!program) program = args[index];
            else files.push(args[index]);
        }
        const match = /^\{\s*print\s+(.+?)\s*\}$/.exec(program);
        if (!match) return commandError("awk: this shell supports simple {print $N} programs");
        const result = files.length ? getTextFiles(session, files) : commandOutput(stdin);
        if (!result.ok) return result;
        const expressions = match[1].split(",").map((expression) => expression.trim());
        const output = result.output.split(/\r?\n/).map((line) => {
            const fields = separator ? line.split(separator) : line.trim().split(/\s+/);
            return expressions.map((expression) => {
                if (expression === "$0") return line;
                const field = /^\$(\d+)$/.exec(expression);
                if (field) return fields[Number(field[1]) - 1] || "";
                return expression.replace(/^["']|["']$/g, "");
            }).join(" ");
        }).join("\n");
        return commandOutput(output);
    }
    if (command === "basename") return commandOutput(baseName(normalizePath(args[0] || session.cwd, session.cwd)));
    if (command === "dirname") return commandOutput(parentPath(normalizePath(args[0] || session.cwd, session.cwd)) || "/");
    if (command === "realpath") return args.length ? commandOutput(normalizePath(args[0], session.cwd)) : commandError("realpath: missing operand");
    if (command === "df") return commandOutput("Filesystem      Size  Used Avail Use% Mounted on\nportfolio      10G  2.1G  7.9G  21% /");
    if (command === "du") return commandOutput(args[0] ? `4.0K\t${normalizePath(args[0], session.cwd)}` : `2.1G\t${session.cwd}`);
    if (command === "free") return commandOutput("              total        used        free\nMem:           8Gi       2.1Gi       5.9Gi\nSwap:            0B          0B          0B");
    if (command === "uptime") return commandOutput("up 1 day,  2 users,  load average: 0.12, 0.08, 0.04");
    if (command === "ps" || command === "top") return commandOutput("  PID TTY          TIME CMD\n    1 ?        00:00:01 portfolio-shell\n  102 pts/0    00:00:00 bash");
    if (command === "test" || command === "[") {
        const expression = args.filter((arg) => arg !== "]");
        const operator = expression[1];
        const path = normalizePath(expression[2] || "", session.cwd);
        const node = session.filesystem[path];
        const success = operator === "-e" ? Boolean(node)
            : operator === "-f" ? node?.type === "file"
                : operator === "-d" ? node?.type === "directory"
                    : false;
        return commandOutput("", success);
    }
    if (command === "alias") return commandOutput("alias ll='ls -la'\nalias la='ls -a'\nalias cls='clear'");
    return commandError(`${command}: command not found (use help for supported commands)`);
};

const runShellLine = (session, source, filesystem) => {
    const parsed = tokenize(source);
    const nextSession = {
        ...session,
        filesystem: Object.fromEntries(Object.entries(filesystem).map(([path, node]) => [path, { ...node }])),
        environment: { ...session.environment },
        commandHistory: [...session.commandHistory, source],
    };
    const promptCwd = session.cwd;
    if (parsed.error) {
        return {
            session: {
                ...nextSession,
                lines: [...session.lines, { kind: "command", cwd: promptCwd, text: source }, { kind: "error", text: parsed.error }],
            },
            filesystem: nextSession.filesystem,
        };
    }

    const groups = groupCommands(parsed.tokens);
    const outputs = [];
    let previousSucceeded = true;
    let cleared = false;
    for (const group of groups) {
        if ((group.connector === "&&" && !previousSucceeded) || (group.connector === "||" && previousSucceeded)) continue;
        let pipelineOutput = "";
        for (const rawStage of group.pipeline) {
            const redirectIndex = rawStage.findIndex((token) => token === ">" || token === ">>");
            const stage = redirectIndex >= 0 ? rawStage.slice(0, redirectIndex) : rawStage;
            const redirect = redirectIndex >= 0
                ? { operator: rawStage[redirectIndex], path: rawStage[redirectIndex + 1] }
                : null;
            const result = runCommand(stage, nextSession, pipelineOutput);
            if (result.clear) {
                cleared = true;
                outputs.length = 0;
            }
            pipelineOutput = result.output;
            previousSucceeded = result.ok;
            if (redirect) {
                if (!redirect.path) {
                    pipelineOutput = "bash: syntax error near unexpected token";
                    previousSucceeded = false;
                } else {
                    const writeResult = writeVirtualFile(
                        nextSession,
                        normalizePath(expandToken(redirect.path, nextSession), nextSession.cwd),
                        pipelineOutput,
                        redirect.operator === ">>",
                    );
                    pipelineOutput = writeResult.output;
                    previousSucceeded = writeResult.ok;
                }
            }
        }
        if (pipelineOutput) outputs.push({ kind: previousSucceeded ? "output" : "error", text: pipelineOutput.replace(/\n$/, "") });
    }

    const lines = cleared ? [] : [...session.lines, { kind: "command", cwd: promptCwd, text: source }];
    return {
        session: {
            ...nextSession,
            lines: [...lines, ...outputs],
        },
        filesystem: nextSession.filesystem,
    };
};

const Terminal = ({ onOpen, skills }) => {
    const [sessions, setSessions] = useState(() => [createSession("tab-1", skills)]);
    const [activeSessionId, setActiveSessionId] = useState("tab-1");
    const [drafts, setDrafts] = useState({});
    const [historyCursor, setHistoryCursor] = useState(0);
    const filesystem = useSyncExternalStore(
        subscribeFilesystem,
        () => readSharedFilesystem(skills),
        () => readSharedFilesystem(skills),
    );
    const inputRef = useRef(null);
    const outputRef = useRef(null);
    const nextTabId = useRef(2);
    const activeSession = sessions.find((session) => session.id === activeSessionId) || sessions[0];
    const draft = drafts[activeSession.id] || "";

    useEffect(() => {
        if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }, [activeSession.lines, draft]);

    useEffect(() => {
        inputRef.current?.focus();
        setHistoryCursor(activeSession.commandHistory.length);
    }, [activeSession.id, activeSession.commandHistory.length]);

    const updateDraft = (value, resetHistoryCursor = true) => {
        setDrafts((current) => ({ ...current, [activeSession.id]: value }));
        if (resetHistoryCursor) setHistoryCursor(activeSession.commandHistory.length);
    };

    const submitCommand = (event) => {
        event.preventDefault();
        const command = draft.trim();
        if (!command) return;
        const result = runShellLine(activeSession, command, filesystem);
        setSessions((current) => current.map((session) => session.id === activeSession.id ? result.session : session));
        publishFilesystem(result.filesystem);
        setDrafts((current) => ({ ...current, [activeSession.id]: "" }));
        setHistoryCursor(result.session.commandHistory.length);
    };

    const createTab = () => {
        const id = `tab-${nextTabId.current++}`;
        setSessions((current) => [...current, createSession(id, skills)]);
        setActiveSessionId(id);
    };

    const closeTab = (event, id) => {
        event.stopPropagation();
        if (sessions.length <= 1) return;
        const closingIndex = sessions.findIndex((session) => session.id === id);
        const nextSessions = sessions.filter((session) => session.id !== id);
        setSessions(nextSessions);
        if (id === activeSessionId) {
            setActiveSessionId(nextSessions[Math.max(0, closingIndex - 1)].id);
        }
    };

    const createWindow = () => {
        const sequence = nextWindowNumber++;
        onOpen(`terminal-window-${Date.now()}-${sequence}`, "terminal", `Terminal ${sequence}`);
    };

    const handleInputKeyDown = (event) => {
        if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            const direction = event.key === "ArrowUp" ? -1 : 1;
            const nextIndex = Math.max(0, Math.min(activeSession.commandHistory.length, historyCursor + direction));
            setHistoryCursor(nextIndex);
            updateDraft(
                nextIndex === activeSession.commandHistory.length ? "" : activeSession.commandHistory[nextIndex],
                false,
            );
        } else if (event.key === "Tab") {
            event.preventDefault();
            const parts = draft.split(/\s+/);
            const partial = parts.at(-1) || "";
            const candidates = parts.length === 1
                ? commandNames
                : listChildren(filesystem, activeSession.cwd, true).map(baseName);
            const matches = candidates.filter((candidate) => candidate.startsWith(partial));
            if (matches.length === 1) updateDraft(`${parts.slice(0, -1).join(" ")}${parts.length > 1 ? " " : ""}${matches[0]} `);
        } else if (event.key === "c" && event.ctrlKey) {
            event.preventDefault();
            updateDraft("");
        }
    };

    return (
        <div aria-label="Portfolio terminal simulator" className="terminal-content">
            <div className="terminal-toolbar">
                <div aria-label="Terminal tabs" className="terminal-tabs" role="tablist">
                    {sessions.map((session, index) => (
                        <div className={session.id === activeSession.id ? "terminal-tab active" : "terminal-tab"} key={session.id}>
                            <button
                                aria-selected={session.id === activeSession.id}
                                className="terminal-tab-select"
                                onClick={() => setActiveSessionId(session.id)}
                                role="tab"
                                type="button"
                            >
                                {`yash@portfolio:${displayPath(session.cwd)}`}
                            </button>
                            <button
                                aria-label={`Close terminal tab ${index + 1}`}
                                className="terminal-tab-close"
                                disabled={sessions.length <= 1}
                                onClick={(event) => closeTab(event, session.id)}
                                type="button"
                            >
                                <X aria-hidden="true" size={12} />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="terminal-toolbar-actions">
                    <button aria-label="New terminal tab" onClick={createTab} title="New terminal tab" type="button">
                        <Plus aria-hidden="true" size={16} />
                    </button>
                    <button aria-label="New terminal window" onClick={createWindow} title="New terminal window" type="button">
                        New window
                    </button>
                </div>
            </div>
            <div
                aria-live="polite"
                className="terminal-screen"
                onClick={() => inputRef.current?.focus()}
                ref={outputRef}
                role="log"
            >
                {activeSession.lines.map((line, index) => line.kind === "command" ? (
                    <div className="terminal-command-line" key={`${index}-${line.text}`}>
                        <span className="terminal-prompt"><strong>yash@portfolio</strong>:{displayPath(line.cwd)}$</span>
                        <span>{line.text}</span>
                    </div>
                ) : (
                    <pre className={`terminal-output-line ${line.kind}`} key={`${index}-${line.text}`}>{line.text}</pre>
                ))}
                <form className="terminal-input-row" onSubmit={submitCommand}>
                    <label className="terminal-prompt" htmlFor={`terminal-input-${activeSession.id}`}>
                        <strong>yash@portfolio</strong>:{displayPath(activeSession.cwd)}$
                    </label>
                    <input
                        autoComplete="off"
                        autoCapitalize="off"
                        aria-label="Terminal command"
                        id={`terminal-input-${activeSession.id}`}
                        onChange={(event) => updateDraft(event.target.value)}
                        onKeyDown={handleInputKeyDown}
                        ref={inputRef}
                        spellCheck="false"
                        value={draft}
                    />
                </form>
            </div>
            <div className="terminal-safety-note">Simulated shell · virtual files only · no host or network commands</div>
        </div>
    );
};

export default Terminal;
