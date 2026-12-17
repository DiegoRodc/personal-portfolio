/* ==================================================
   Interactive network diagram: Universal Remedies campus
   Draws the topology, shows device details, traces
   flows against the access policy, and simulates
   failures (VRRP, dual ISP, dual fiber).
================================================== */

(function () {

    const SVG_NS = "http://www.w3.org/2000/svg";
    const svg = document.getElementById("topology");
    if (!svg) return;

    /* ---------- Devices and zones ---------- */

    const NODES = {
        internet: { x: 500, y: 45, w: 120, kind: "external", label: "Internet", sub: "Public network",
            role: "Two independent Internet circuits, one per building, so a single provider outage doesn't take the campus offline.",
            facts: [["Circuits", "ISP A (Office), ISP B (Lab)"]],
            security: ["Only the two edge firewalls touch the Internet", "No inbound services are exposed; everything inbound is denied by default"] },

        hq: { x: 500, y: 130, w: 150, kind: "external", label: "HQ & cloud", sub: "Chicago · regional · SaaS",
            role: "Internal applications hosted at the Chicago headquarters and in the cloud, plus the San Antonio and Vancouver offices. Reached only through encrypted site-to-site IPsec tunnels.",
            facts: [["Tunnels", "IKEv2 · AES-256-GCM · certificate auth"], ["Built from", "Both edge firewalls (Office primary, Lab backup)"]],
            security: ["HQ resources are never exposed to the public Internet", "Only internal VLANs may use the tunnels; guests can't", "Tunnel traffic is still filtered by the firewall rule set"] },

        ispA: { x: 250, y: 130, kind: "isp", label: "ISP A", sub: "Dedicated · Office",
            role: "Primary Internet circuit, terminated on the Office edge firewall.",
            facts: [["Cost", "$1,250 / month"]], security: ["Separate provider from ISP B, so one outage can't take both down"] },

        ispB: { x: 750, y: 130, kind: "isp", label: "ISP B", sub: "Dedicated · Lab",
            role: "Second Internet circuit, terminated on the Lab firewall. Carries Lab guest traffic day to day and the whole campus if ISP A or the Office firewall fails.",
            facts: [["Cost", "$1,250 / month"]], security: ["Gives the campus a second, independent path to the Internet and HQ"] },

        fwO: { x: 250, y: 215, kind: "firewall", label: "Edge firewall", sub: "Netgate 8300 · Office",
            role: "Primary Internet edge. Stateful, default-deny firewall that also terminates the IPsec VPNs to HQ and inspects traffic with an IDS/IPS.",
            facts: [["Platform", "pfSense+ on Netgate 8300"], ["Uplinks", "ISP A, Office gateways 1 and 2"], ["Logs to", "Splunk SIEM"]],
            security: ["Default deny inbound; outbound allowed only per VLAN policy", "Suricata IDS/IPS on the WAN and VPN interfaces", "Admin UI reachable only from the Management VLAN", "Gateway-group failover to the Lab firewall and ISP B"] },

        fwL: { x: 750, y: 215, kind: "firewall", label: "Backup firewall", sub: "Netgate 6100 · Lab",
            role: "Second edge firewall on ISP B with the same rule set. Takes over Internet and VPN traffic for both buildings if the Office edge or ISP A fails.",
            facts: [["Platform", "pfSense+ on Netgate 6100"], ["Uplinks", "ISP B, Lab gateways 1 and 2"]],
            security: ["Same default-deny rule set as the Office edge", "Its own IPsec tunnels to HQ, kept up as a standby path", "The Ops Lab has no path to it"] },

        gwO1: { x: 405, y: 280, kind: "router", label: "Office gateway 1", sub: "ISR 4321 · VRRP master",
            role: "Routes between the Office VLANs and enforces the access policy with ACLs. Shares the virtual gateway address (.1) of every Office VLAN with gateway 2 using VRRP.",
            facts: [["VLAN address", "172.16.X.2 (virtual .1)"], ["Fiber link 1", "172.16.254.1/30 ↔ Lab gateway 1"]],
            security: ["Inter-VLAN ACLs: endpoints reach services, not each other", "VRRP authentication so a rogue device can't claim the gateway", "SSH only, from the Management VLAN"] },

        gwO2: { x: 405, y: 365, kind: "router", label: "Office gateway 2", sub: "ISR 4321 · VRRP backup",
            role: "Standby half of the Office VRRP pair. Takes over the .1 virtual gateway in about 3 seconds if gateway 1 fails, so devices keep working without any change.",
            facts: [["VLAN address", "172.16.X.3 (virtual .1)"], ["Fiber link 2", "172.16.254.5/30 ↔ Lab gateway 2"]],
            security: ["Same ACLs as gateway 1, so failover doesn't open anything up"] },

        gwL1: { x: 595, y: 280, kind: "router", label: "Lab gateway 1", sub: "ISR 4321 · VRRP master",
            role: "Routes between the Lab VLANs and enforces the access policy with ACLs. VRRP pair with Lab gateway 2.",
            facts: [["VLAN address", "172.16.X.2 (virtual .1)"], ["Fiber link 1", "172.16.254.2/30 ↔ Office gateway 1"]],
            security: ["Office and Lab departments are separated by ACLs", "Guest VLAN may only reach the Internet", "Has no interface in the Ops Lab network"] },

        gwL2: { x: 595, y: 365, kind: "router", label: "Lab gateway 2", sub: "ISR 4321 · VRRP backup",
            role: "Standby half of the Lab VRRP pair. Takes over the .1 virtual gateway if Lab gateway 1 fails.",
            facts: [["VLAN address", "172.16.X.3 (virtual .1)"], ["Fiber link 2", "172.16.254.6/30 ↔ Office gateway 2"]],
            security: ["Same ACLs as Lab gateway 1"] },

        swO: { x: 250, y: 440, kind: "switch", label: "Office switches", sub: "3 × 24-port PoE",
            role: "Access switches in the Office network room. Every wall drop, phone and access point plugs in here; 802.1Q trunks run to both Office gateways.",
            facts: [["Uplinks", "Office gateway 1 and 2"], ["Power", "PoE for 22 phones and 4 APs, on UPS"]],
            security: ["DHCP snooping and Dynamic ARP Inspection stop rogue DHCP servers and ARP spoofing", "Port security and BPDU guard on user ports", "Unused ports shut down and parked in an unused VLAN", "Lockable rack in a locked network room"] },

        swL: { x: 725, y: 440, kind: "switch", label: "Lab switch", sub: "24-port PoE · internal",
            role: "Switch for the Lab's internal network: Administration, the internal drops in the Control Room, Analytical Lab and Conference Room, and the two Lab APs.",
            facts: [["Uplinks", "Lab gateway 1 and 2"], ["Drops", "Internal drops in Admin, Control, Analytical, Conference"]],
            security: ["Same port protections as the Office switches", "No cable to the Ops Lab switch"] },

        swOps: { x: 890, y: 440, kind: "isolated", label: "Ops Lab switch", sub: "48-port · no uplink",
            role: "A physically separate switch for the 36 Ops Lab drops (30 in the Operations Lab, 4 in the Analytical Lab, 2 in the Control Room). It has no cable to any router, firewall or other switch.",
            facts: [["Drops", "36 (purple jacks and patch panels)"], ["Subnet", "172.16.200.0/24, no gateway"]],
            security: ["Isolation is physical, so no misconfiguration can route it to the Internet", "Color-coded jacks so equipment isn't patched into the wrong network", "Data moves in or out only on scanned, approved media"] },

        apO: { x: 95, y: 440, kind: "ap", label: "Office APs ×4", sub: "Wi-Fi 6 · EAP610",
            role: "Four access points covering the Office (top-left, top-right, bottom-left, bottom-right). Each broadcasts the Corporate and Guest networks.",
            facts: [["Corporate Wi-Fi", "WPA3-Enterprise → VLAN 100"], ["Guest Wi-Fi", "WPA3 + client isolation → VLAN 190"], ["Managed by", "Omada controller (Services VLAN)"]],
            security: ["Corporate Wi-Fi uses 802.1X: each employee signs in with their own account", "Guests can't see each other's devices", "AP management on the Management VLAN only"] },

        apL: { x: 595, y: 440, kind: "ap", label: "Lab APs ×2", sub: "Wi-Fi 6 · EAP610",
            role: "AP-CONF covers the 60-person Conference Room with Guest Wi-Fi; AP-MAIN covers Administration, the Control Room and the Analytical Lab with Corporate Wi-Fi.",
            facts: [["AP-CONF", "Guest Wi-Fi → VLAN 190"], ["AP-MAIN", "Corporate Wi-Fi → VLAN 100"]],
            security: ["Same SSIDs and security as the Office", "No Wi-Fi on the Ops Lab network"] },

        nas: { x: 405, y: 440, kind: "service", label: "Services", sub: "VLAN 150 · NAS",
            role: "Shared file storage and backups, plus the Wi-Fi controller and the Splunk forwarder. A replica NAS in the Lab network room keeps a copy in the other building.",
            facts: [["Storage", "2 × QNAP TS-464U, RAID 6"], ["Subnet", "172.16.150.0/24 (Lab replica 172.16.151.0/24)"]],
            security: ["3-2-1 backups: primary NAS, replica in the Lab, encrypted offsite copy", "Immutable snapshots so ransomware can't delete backups", "SMB 3 with encryption; no guest or Ops Lab access"] },

        wifi: { x: 80, y: 550, w: 100, kind: "trusted", label: "Corporate Wi-Fi", sub: "VLAN 100",
            role: "Employee laptops and phones on Wi-Fi. Same access as a wired desk in their department.",
            facts: [["Subnet", "172.16.100.0/24 (Lab 172.16.101.0/24)"]],
            security: ["WPA3-Enterprise with per-user sign-in (802.1X)"] },

        staff: { x: 190, y: 550, w: 100, kind: "trusted", label: "Office staff", sub: "VLANs 10–80",
            role: "Wired desks in the Office: administration, marketing and sales, HR and accounting, training, the doctor, the classroom and the conference room. Each department has its own VLAN.",
            facts: [["Subnets", "172.16.10.0/24 – 172.16.80.0/24"], ["Gateway", ".1 (VRRP)"]],
            security: ["Departments can't reach each other's PCs, which limits lateral movement", "The doctor's VLAN 60 holds medical data and is reachable only by IT support"] },

        it: { x: 300, y: 550, w: 100, kind: "it", label: "IT staff", sub: "VLAN 30",
            role: "The two IT staff. The only users who can manage network devices or remote into other users' PCs.",
            facts: [["Subnet", "172.16.30.0/24"]],
            security: ["Only VLAN allowed into the Management VLAN", "Admin sessions use SSH/HTTPS with MFA and are logged to Splunk"] },

        mgmt: { x: 410, y: 550, w: 100, kind: "mgmt", label: "Management", sub: "VLAN 90",
            role: "The admin interfaces of every switch, AP, gateway, firewall and UPS. Separated so ordinary users never see a login page for network gear.",
            facts: [["Subnet", "172.16.90.0/24 (Lab 172.16.91.0/24)"]],
            security: ["Reachable only from the IT VLAN, over SSH and HTTPS", "Telnet, HTTP and SNMPv1/v2 disabled; SNMPv3 only"] },

        guest: { x: 595, y: 550, w: 100, kind: "guest", label: "Guest Wi-Fi", sub: "VLAN 190",
            role: "Visitors in the Lab Conference Room (60 people) and the Office Classroom (30 students). Internet only.",
            facts: [["Subnet", "172.16.190.0/24 (Lab 172.16.191.0/24)"]],
            security: ["Internet only: every internal and HQ address is blocked", "Client isolation: guests can't reach each other", "Bandwidth-limited so guests can't starve staff"] },

        labstaff: { x: 725, y: 550, w: 100, kind: "trusted", label: "Lab staff", sub: "VLANs 110, 120",
            role: "VLAN 110: the Director of Operations, Pharmacist and Technician. VLAN 120: the internal drops in the Control Room, Analytical Lab and Conference Room.",
            facts: [["Subnets", "172.16.110.0/24, 172.16.120.0/24"]],
            security: ["Separated from the Office departments by ACLs", "Reaches HQ, the Internet and shared storage"] },

        ops: { x: 890, y: 550, w: 100, kind: "isolated", label: "Ops Lab gear", sub: "VLAN 200 · isolated",
            role: "Test, manufacturing and medical equipment. It must never reach the Internet or the office network, so it has its own switch and no gateway.",
            facts: [["Subnet", "172.16.200.0/24, no default gateway"], ["Drops", "36"]],
            security: ["No route to anything: not the Internet, HQ or the internal network", "Separate hardware, not just a VLAN on a shared switch"] }
    };

    /* ---------- Links ---------- */

    const LINKS = [
        { a: "internet", b: "ispA" }, { a: "internet", b: "ispB" },
        { a: "ispA", b: "fwO" }, { a: "ispB", b: "fwL" },
        { a: "fwO", b: "hq", vpn: true, needs: "ispA" },
        { a: "fwL", b: "hq", vpn: true, needs: "ispB" },
        { a: "fwO", b: "gwO1" }, { a: "fwO", b: "gwO2" },
        { a: "fwL", b: "gwL1" }, { a: "fwL", b: "gwL2" },
        { id: "fiber1", a: "gwO1", b: "gwL1", fiber: true },
        { id: "fiber2", a: "gwO2", b: "gwL2", fiber: true },
        { a: "gwO1", b: "swO" }, { a: "gwO2", b: "swO" },
        { a: "gwL1", b: "swL" }, { a: "gwL2", b: "swL" },
        { a: "swO", b: "apO" }, { a: "swO", b: "nas" },
        { a: "swO", b: "staff" }, { a: "swO", b: "it" }, { a: "swO", b: "mgmt" },
        { a: "apO", b: "wifi" },
        { a: "swL", b: "apL" }, { a: "swL", b: "labstaff" }, { a: "apL", b: "guest" },
        { a: "swOps", b: "ops" }
    ];
    LINKS.forEach((l) => { if (!l.id) l.id = l.a + "-" + l.b; });

    /* Nodes traffic may end at but never pass through */
    const TERMINAL = new Set(["internet", "hq", "nas", "mgmt", "staff", "it", "wifi", "guest", "labstaff", "ops"]);

    /* ---------- Access policy ---------- */

    const SOURCES = ["staff", "it", "wifi", "labstaff", "guest", "ops"];
    const DESTS = ["internet", "hq", "nas", "mgmt", "staff", "labstaff", "guest", "ops"];
    const DEST_LABEL = {
        internet: "Internet", hq: "HQ & cloud apps", nas: "Shared files (NAS)", mgmt: "Network devices",
        staff: "Office staff PCs", labstaff: "Lab staff PCs", guest: "Guest devices", ops: "Ops Lab equipment"
    };
    const INTERNAL = new Set(["staff", "it", "wifi", "labstaff"]);

    function policy(src, dst) {
        if (src === "ops" || dst === "ops") {
            return { allow: false, at: "airgap", why: "The Ops Lab switch has no cable to the rest of the network, so no route exists in either direction." };
        }
        if (src === "guest") {
            if (dst === "internet") return { allow: true, ports: "HTTPS 443, HTTP 80, DNS 53", why: "Guests get Internet access only, through the firewall's filtering." };
            return { allow: false, at: "gateway", why: "Guest ACL: deny every private (RFC 1918) and HQ address, permit only the Internet." };
        }
        if (dst === "guest") {
            return { allow: false, at: "gateway", why: "Guest devices are untrusted, so internal VLANs can't open connections to them either." };
        }
        if (dst === "internet") {
            return { allow: true, ports: "HTTPS 443, HTTP 80; DNS through the internal resolver", why: "Outbound web access, inspected by the firewall's IDS/IPS and logged to Splunk." };
        }
        if (dst === "hq") {
            return { allow: true, ports: "HTTPS 443, LDAPS 636, SMB 445 (HQ servers only)", why: "Internal users reach HQ and cloud apps over the encrypted IPsec tunnel." };
        }
        if (dst === "nas") {
            return { allow: true, ports: "SMB 445 (SMB 3, encrypted)", why: "Every internal VLAN can use shared storage; access is controlled by NAS accounts." };
        }
        if (dst === "mgmt") {
            if (src === "it") return { allow: true, ports: "SSH 22, HTTPS 443", why: "Only the IT VLAN may manage network devices." };
            return { allow: false, at: "gateway", why: "Management ACL: only the IT VLAN (30) may reach device admin interfaces." };
        }
        // PC to PC
        if (src === "it" && INTERNAL.has(dst)) {
            return { allow: true, ports: "RDP 3389, WinRM 5986", why: "IT can remote into users' PCs for support." };
        }
        if (src === "labstaff" && dst === "staff" || src !== "labstaff" && dst === "labstaff") {
            return { allow: false, at: "gateway", why: "Office and Lab departments are separated; they share data through the NAS or HQ apps." };
        }
        return { allow: false, at: "gateway", why: "User PCs can't open connections to other departments' PCs. This stops malware from spreading sideways." };
    }

    /* ---------- Failure simulation ---------- */

    const failed = new Set();

    function linkUp(l) {
        if (failed.has(l.id) || failed.has(l.a) || failed.has(l.b)) return false;
        if (l.needs && failed.has(l.needs)) return false;
        return true;
    }

    function neighbors(id) {
        const out = [];
        LINKS.forEach((l) => {
            if (!linkUp(l)) return;
            if (l.a === id) out.push([l.b, l]);
            else if (l.b === id) out.push([l.a, l]);
        });
        return out;
    }

    /* Breadth-first search; link order makes gateway 1 (VRRP master) the preferred path */
    function findPath(from, to) {
        if (failed.has(from) || failed.has(to)) return null;
        const prev = { [from]: null };
        const queue = [from];
        while (queue.length) {
            const cur = queue.shift();
            if (cur === to) break;
            if (cur !== from && TERMINAL.has(cur)) continue;
            neighbors(cur).forEach(([next, link]) => {
                if (!(next in prev)) { prev[next] = [cur, link]; queue.push(next); }
            });
        }
        if (!(to in prev)) return null;
        const nodes = [to], links = [];
        let cur = to;
        while (prev[cur]) { links.push(prev[cur][1]); cur = prev[cur][0]; nodes.push(cur); }
        return { nodes: nodes.reverse(), links: links.reverse() };
    }

    /* Routed path: every flow leaves its VLAN through the gateway (where the ACLs live) */
    function findRoute(from, to) {
        const toGw = findPathTo(from, (id) => NODES[id].kind === "router");
        if (!toGw) return null;
        const gw = toGw.nodes[toGw.nodes.length - 1];
        const rest = findPath(gw, to);
        if (!rest) return null;
        return { nodes: toGw.nodes.concat(rest.nodes.slice(1)), links: toGw.links.concat(rest.links) };
    }

    function findPathTo(from, isGoal) {
        const prev = { [from]: null };
        const queue = [from];
        let goal = null;
        while (queue.length && !goal) {
            const cur = queue.shift();
            if (cur !== from && isGoal(cur)) { goal = cur; break; }
            if (cur !== from && TERMINAL.has(cur)) continue;
            neighbors(cur).forEach(([next, link]) => {
                if (!(next in prev)) { prev[next] = [cur, link]; queue.push(next); }
            });
        }
        if (!goal) return null;
        const nodes = [goal], links = [];
        let cur = goal;
        while (prev[cur]) { links.push(prev[cur][1]); cur = prev[cur][0]; nodes.push(cur); }
        return { nodes: nodes.reverse(), links: links.reverse() };
    }

    /* ---------- Drawing ---------- */

    function el(tag, attrs, parent) {
        const e = document.createElementNS(SVG_NS, tag);
        Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
        if (parent) parent.appendChild(e);
        return e;
    }
    function text(str, attrs, parent) {
        const t = el("text", attrs, parent);
        t.textContent = str;
        return t;
    }

    const H = 46;
    const width = (n) => n.w || 104;

    // Buildings
    const layerBg = el("g", {}, svg);
    el("rect", { x: 20, y: 172, width: 470, height: 438, rx: 14, class: "building" }, layerBg);
    el("rect", { x: 510, y: 172, width: 470, height: 438, rx: 14, class: "building" }, layerBg);
    text("OFFICE BUILDING", { x: 36, y: 196, class: "building-label" }, layerBg);
    text("LAB BUILDING", { x: 526, y: 196, class: "building-label" }, layerBg);
    text("~¼ mile", { x: 500, y: 318, class: "fiber-note" }, layerBg);

    // Links
    const layerLinks = el("g", {}, svg);
    const linkEls = {};
    LINKS.forEach((l) => {
        const A = NODES[l.a], B = NODES[l.b];
        let cls = "link";
        if (l.vpn) cls += " link-vpn";
        if (l.fiber) cls += " link-fiber";
        linkEls[l.id] = el("line", { x1: A.x, y1: A.y, x2: B.x, y2: B.y, class: cls }, layerLinks);
    });
    text("Fiber 1", { x: 500, y: 272, class: "link-label" }, layerLinks);
    text("Fiber 2", { x: 500, y: 357, class: "link-label" }, layerLinks);
    text("IPsec VPN", { x: 360, y: 162, class: "link-label link-label-vpn" }, layerLinks);
    text("IPsec VPN", { x: 640, y: 162, class: "link-label link-label-vpn" }, layerLinks);

    // Air gap
    const gap = el("g", { class: "airgap" }, layerLinks);
    el("line", { x1: 777, y1: 440, x2: 838, y2: 440, class: "airgap-line" }, gap);
    el("path", { d: "M801 433 l14 14 M815 433 l-14 14", class: "airgap-x" }, gap);
    text("air gap", { x: 808, y: 424, class: "airgap-label" }, gap);

    // Nodes
    const layerNodes = el("g", {}, svg);
    const nodeEls = {};
    Object.entries(NODES).forEach(([id, n]) => {
        const w = width(n);
        const g = el("g", {
            class: "node kind-" + n.kind, tabindex: "0", role: "button",
            "aria-label": n.label + ", " + n.sub + ". Show details", "data-id": id
        }, layerNodes);
        el("rect", { x: n.x - w / 2, y: n.y - H / 2, width: w, height: H, rx: 8, class: "node-box" }, g);
        text(n.label, { x: n.x, y: n.y - 4, class: "node-label" }, g);
        text(n.sub, { x: n.x, y: n.y + 12, class: "node-sub" }, g);
        el("path", { d: `M${n.x + w / 2 - 14} ${n.y - H / 2 - 6} l12 12 M${n.x + w / 2 - 2} ${n.y - H / 2 - 6} l-12 12`, class: "node-block" }, g);
        text("DOWN", { x: n.x, y: n.y + H / 2 + 13, class: "node-down" }, g);
        g.addEventListener("click", () => select(id));
        g.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(id); }
        });
        nodeEls[id] = g;
    });

    /* ---------- Details panel ---------- */

    const panel = document.getElementById("node-panel");
    let selected = null;

    function select(id) {
        selected = id;
        Object.entries(nodeEls).forEach(([k, g]) => g.classList.toggle("selected", k === id));
        const n = NODES[id];
        panel.replaceChildren();
        const kicker = document.createElement("span");
        kicker.className = "panel-kicker";
        kicker.textContent = n.sub;
        const h = document.createElement("h3");
        h.textContent = n.label;
        const p = document.createElement("p");
        p.textContent = n.role;
        panel.append(kicker, h, p);
        if (n.facts && n.facts.length) {
            const dl = document.createElement("dl");
            n.facts.forEach(([k, v]) => {
                const dt = document.createElement("dt"); dt.textContent = k;
                const dd = document.createElement("dd"); dd.textContent = v;
                dl.append(dt, dd);
            });
            panel.append(dl);
        }
        if (n.security && n.security.length) {
            const h4 = document.createElement("h4");
            h4.textContent = "Security";
            const ul = document.createElement("ul");
            n.security.forEach((s) => { const li = document.createElement("li"); li.textContent = s; ul.append(li); });
            panel.append(h4, ul);
        }
    }

    /* ---------- Flow tracing ---------- */

    const srcSel = document.getElementById("flow-src");
    const dstSel = document.getElementById("flow-dst");
    const result = document.getElementById("flow-result");

    SOURCES.forEach((id) => srcSel.add(new Option(NODES[id].label + " (" + NODES[id].sub + ")", id)));
    function fillDests() {
        const keep = dstSel.value;
        dstSel.replaceChildren();
        DESTS.filter((d) => d !== srcSel.value).forEach((d) => dstSel.add(new Option(DEST_LABEL[d], d)));
        if ([...dstSel.options].some((o) => o.value === keep)) dstSel.value = keep;
    }

    function clearTrace() {
        Object.values(linkEls).forEach((e) => e.classList.remove("on-path", "on-path-blocked"));
        Object.values(nodeEls).forEach((e) => e.classList.remove("on-path", "on-path-blocked", "blocked-here"));
        gap.classList.remove("blocked-here");
    }

    function mark(path, upto, cls) {
        const stop = upto ? path.nodes.indexOf(upto) : path.nodes.length - 1;
        path.nodes.slice(0, stop + 1).forEach((id) => nodeEls[id].classList.add(cls));
        path.links.slice(0, stop).forEach((l) => linkEls[l.id].classList.add(cls));
    }

    function line(strong, rest, cls) {
        const p = document.createElement("p");
        if (cls) p.className = cls;
        if (strong) { const b = document.createElement("strong"); b.textContent = strong; p.append(b, " "); }
        p.append(rest);
        return p;
    }

    function trace() {
        clearTrace();
        const src = srcSel.value, dst = dstSel.value;
        const rule = policy(src, dst);
        result.replaceChildren();
        result.className = "flow-result";

        if (rule.at === "airgap") {
            result.classList.add("is-blocked");
            result.append(line("Blocked: no physical path.", rule.why));
            const side = src === "ops" ? findPath("ops", "swOps") : findPath(src, "swL");
            if (side) mark(side, null, "on-path-blocked");
            gap.classList.add("blocked-here");
            return;
        }

        const path = failed.has(src) ? null : findRoute(src, dst);

        if (!rule.allow) {
            result.classList.add("is-blocked");
            const gw = path && path.nodes.find((id) => NODES[id].kind === "router");
            result.append(line("Blocked" + (gw ? " at " + NODES[gw].label + "." : "."), rule.why));
            if (path && gw) { mark(path, gw, "on-path-blocked"); nodeEls[gw].classList.add("blocked-here"); }
            return;
        }

        if (!path) {
            result.classList.add("is-down");
            result.append(line("Allowed by policy, but unreachable.", "Too many failures: every path to the destination is down. Restore a device to bring it back."));
            return;
        }

        result.classList.add("is-allowed");
        mark(path, null, "on-path");
        result.append(line("Allowed.", rule.why));
        result.append(line("Ports:", rule.ports, "flow-meta"));
        result.append(line("Path:", path.nodes.map((id) => NODES[id].label).join(" → "), "flow-meta"));

        const notes = [];
        const uses = (id) => path.nodes.includes(id);
        if ((failed.has("gwO1") && uses("gwO2")) || (failed.has("gwL1") && uses("gwL2"))) {
            notes.push("VRRP failover: gateway 2 took over the .1 virtual gateway, so devices kept their settings.");
        }
        if (failed.has("fiber1") && path.links.some((l) => l.id === "fiber2")) {
            notes.push("Fiber 1 is cut, so traffic between buildings uses fiber 2.");
        }
        const officeSide = ["staff", "it", "wifi", "nas", "mgmt"].includes(src);
        if (officeSide && uses("fwL")) notes.push("Edge failover: Office traffic crossed the fiber and left through the Lab firewall and ISP B.");
        if (!officeSide && uses("fwO") && (dst === "internet" || dst === "hq")) notes.push("Edge failover: Lab traffic crossed the fiber and left through the Office firewall and ISP A.");
        notes.forEach((n) => result.append(line("", n, "flow-note")));
    }

    srcSel.addEventListener("change", () => { fillDests(); trace(); });
    dstSel.addEventListener("change", trace);

    /* ---------- Failure toggles ---------- */

    document.querySelectorAll("[data-fail]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = btn.dataset.fail;
            if (failed.has(id)) failed.delete(id); else failed.add(id);
            const down = failed.has(id);
            btn.setAttribute("aria-pressed", String(down));
            if (nodeEls[id]) nodeEls[id].classList.toggle("failed", down);
            LINKS.forEach((l) => linkEls[l.id].classList.toggle("failed", !linkUp(l)));
            trace();
        });
    });
    document.getElementById("fail-reset").addEventListener("click", () => {
        failed.clear();
        document.querySelectorAll("[data-fail]").forEach((b) => b.setAttribute("aria-pressed", "false"));
        Object.values(nodeEls).forEach((e) => e.classList.remove("failed"));
        Object.values(linkEls).forEach((e) => e.classList.remove("failed"));
        trace();
    });

    /* ---------- Policy matrix ---------- */

    const matrix = document.getElementById("policy-matrix");
    if (matrix) {
        const thead = matrix.createTHead().insertRow();
        const corner = document.createElement("th");
        corner.textContent = "From ↓  To →";
        thead.append(corner);
        DESTS.forEach((d) => { const th = document.createElement("th"); th.scope = "col"; th.textContent = DEST_LABEL[d]; thead.append(th); });
        const tbody = matrix.createTBody();
        SOURCES.forEach((s) => {
            const row = tbody.insertRow();
            const th = document.createElement("th");
            th.scope = "row";
            th.textContent = NODES[s].label;
            row.append(th);
            DESTS.forEach((d) => {
                const td = row.insertCell();
                if (s === d) { td.className = "cell-self"; td.textContent = "–"; return; }
                const r = policy(s, d);
                const b = document.createElement("button");
                b.type = "button";
                b.className = r.allow ? "cell-allow" : "cell-block";
                b.textContent = r.allow ? "✓" : "✕";
                b.title = (r.allow ? "Allowed: " : "Blocked: ") + r.why;
                b.setAttribute("aria-label", NODES[s].label + " to " + DEST_LABEL[d] + ": " + b.title + " Trace this flow on the diagram.");
                b.addEventListener("click", () => {
                    srcSel.value = s; fillDests(); dstSel.value = d; trace();
                    document.getElementById("explore").scrollIntoView({ behavior: "smooth" });
                });
                td.append(b);
            });
        });
    }

    /* ---------- Start ---------- */

    srcSel.value = "staff";
    fillDests();
    dstSel.value = "internet";
    trace();
    select("fwO");

})();
