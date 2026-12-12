
const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const COL = [
    '#0aa5b8',
    '#3b82f6',
    '#6366f1',
    '#14b8a6',
    '#06b6d4',
    '#8b5cf6',
    '#22d3ee'
];

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function ini(n) {
    return 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
        '<rect width="100" height="100" fill="#0aa5b8"/>' +
        '<text x="50" y="64" font-size="40" font-family="sans-serif" fill="#fff" text-anchor="middle">' +
        n +
        '</text></svg>'
    );
}

function mk(id, f, m, l, g, e, c, d, days, h) {
    const recs = [];
    const now = new Date();

    for (let i = 1; i <= 21; i++) {
        const x = new Date(now);
        x.setDate(now.getDate() - i);

        if (days.includes(x.getDay())) {
            recs.push({
                date: x.toISOString().slice(0, 10),
                hrs: Math.max(
                    0.5,
                    +(h + ((i * 7 + id) % 3 - 1) * 0.5).toFixed(1)
                )
            });
        }
    }

    return {
        id,
        fn: f,
        mn: m,
        ln: l,
        gender: g,
        email: e,
        contact: c,
        desc: d,
        days,
        hrs: h,
        photo: '',
        recs
    };
}

let M = null;

try {
    M = JSON.parse(localStorage.getItem('gym_members') || 'null');
} catch (e) {
    M = null;
}

if (!M) {
    M = [
        mk(
            1,
            'Aarav',
            'K',
            'Sharma',
            'Male',
            'aarav@mail.com',
            '9800000001',
            'Strength training, 3x a week',
            [1, 3, 5],
            2
        ),

        mk(
            2,
            'Sita',
            '',
            'Rai',
            'Female',
            'sita@mail.com',
            '9800000002',
            'Yoga and cardio lover',
            [0, 2, 4, 6],
            1.5
        ),

        mk(
            3,
            'Rohan',
            'P',
            'Thapa',
            'Male',
            'rohan@mail.com',
            '9800000003',
            'Weight loss programme',
            [1, 2, 3, 4, 5],
            1
        )
    ];
}

const save = () => {
    try {
        localStorage.setItem('gym_members', JSON.stringify(M));
    } catch (e) {}
};

const av = m => m.photo || ini(
    (m.fn[0] + (m.ln[0] || '')).toUpperCase()
);

const full = m => [
    m.fn,
    m.mn,
    m.ln
].filter(Boolean).join(' ');


// THEME MANAGEMENT

const th = $('#theme');

function setT(t) {
    document.documentElement.dataset.theme = t;

    th.innerHTML = t === 'dark'
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
}

setT(
    matchMedia('(prefers-color-scheme:dark)').matches
        ? 'dark'
        : 'light'
);

th.onclick = () => {
    setT(
        document.documentElement.dataset.theme === 'dark'
            ? 'light'
            : 'dark'
    );
};


// SIDEBAR

$('#burger').onclick = () => {
    $('#side').classList.toggle('open');
};


// PAGE NAVIGATION

const T = {
    home: 'Home',
    about: 'About',
    calendar: 'Calendar',
    members: 'Gym Members',
    days: 'Working Days',
    strength: 'Strength Zone',
    yoga: 'Yoga Studio'
};

function route() {
    const h = (location.hash || '#home').slice(1);
    const p = T[h] ? h : 'home';

    $$('.page').forEach(e => {
        e.classList.toggle('on', e.id === p);
    });

    $$('.side a').forEach(a => {
        a.classList.toggle('on', a.hash === '#' + p);
    });

    $('#title').textContent = T[p];

    $('#side').classList.remove('open');

    scrollTo(0, 0);
}

addEventListener('hashchange', route);


// IMAGE SLIDER

(function () {
    const sw = $('#sw');
    const tr = sw.querySelector('.track');
    const n = 3;
    const dots = sw.querySelector('.dots');

    let i = 0;
    let t;
    let sx = null;

    for (let k = 0; k < n; k++) {
        const s = document.createElement('span');

        s.onclick = () => go(k);

        dots.append(s);
    }

    function go(k) {
        i = (k + n) % n;

        tr.style.transform = 'translateX(-' + i * 100 + '%)';

        [...dots.children].forEach((d, j) => {
            d.classList.toggle('on', j === i);
        });

        clearInterval(t);

        t = setInterval(() => go(i + 1), 4500);
    }

    sw.querySelector('.l').onclick = () => go(i - 1);
    sw.querySelector('.r').onclick = () => go(i + 1);

    sw.onpointerdown = e => {
        sx = e.clientX;
    };

    sw.onpointerup = e => {
        if (sx !== null && Math.abs(e.clientX - sx) > 40) {
            go(i + (e.clientX < sx ? 1 : -1));
        }

        sx = null;
    };

    go(0);
})();


// WORKING DAYS CHECKBOXES

$('#dpick').innerHTML = D.map((d, i) =>
    '<label style="flex-direction:row">' +
    '<input type="checkbox" value="' + i + '">' +
    '<span>' + d + '</span>' +
    '</label>'
).join('');


// MAIN RENDER FUNCTION

function render() {

    // DASHBOARD STATISTICS

    $('#stats').innerHTML = [
        [
            'Members',
            M.length,
            'users'
        ],
        [
            'Records',
            M.reduce((a, m) => a + m.recs.length, 0),
            'list-check'
        ],
        [
            'Total hours',
            M.reduce(
                (a, m) => a + m.recs.reduce((x, r) => x + r.hrs, 0),
                0
            ).toFixed(0),
            'stopwatch'
        ],
        [
            'Working today',
            M.filter(m => m.days.includes(new Date().getDay())).length,
            'person-running'
        ]
    ].map(s =>
        '<div class="card stat">' +
        '<i class="fa-solid fa-' + s[2] + '"></i>' +
        '<b>' + s[1] + '</b>' +
        s[0] +
        '</div>'
    ).join('');


    // MEMBER CARDS

    $('#mgrid').innerHTML = M.length
        ? M.map(m =>
            '<div class="card mem" data-id="' + m.id + '">' +

            '<button class="btn red rm" data-rm="' + m.id + '">' +
            '<i class="fa-solid fa-trash"></i> Remove' +
            '</button>' +

            '<img src="' + av(m) + '" alt="">' +

            '<p>' + esc(full(m)) + '</p>' +

            '<small>' + esc(m.contact || m.email || '') + '</small>' +

            '</div>'
        ).join('')
        : '<p style="color:var(--mu)">No members yet.</p>';


    // WORKING DAYS

    $('#dayc').innerHTML = D.map((d, i) => {

        const l = M.filter(m => m.days.includes(i));

        return '<div class="card">' +

            '<h2>' + d + '</h2>' +

            (
                l.map(m =>
                    '<div class="chip" data-id="' + m.id + '">' +

                    '<img src="' + av(m) + '" alt="">' +

                    esc(m.fn) +

                    '</div>'
                ).join('')

                || '<small style="color:var(--mu)">Nobody</small>'
            ) +

            '</div>';

    }).join('');

    drawCal();
}


// HTML ESCAPING

function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;'
    }[c]));
}


// MEMBER CARD EVENTS

$('#mgrid').onclick = e => {

    const r = e.target.closest('[data-rm]');

    if (r) {
        e.stopPropagation();

        if (r.dataset.arm) {

            M = M.filter(m => m.id != r.dataset.rm);

            save();
            render();

        } else {

            r.dataset.arm = 1;
            r.textContent = 'Sure?';

            setTimeout(() => {
                if (r.isConnected) {
                    r.dataset.arm = '';

                    r.innerHTML =
                        '<i class="fa-solid fa-trash"></i> Remove';
                }
            }, 2500);
        }

        return;
    }

    const c = e.target.closest('.mem');

    if (c) {
        detail(+c.dataset.id);
    }
};


// WORKING DAY EVENTS

$('#dayc').onclick = e => {

    const c = e.target.closest('.chip');

    if (c) {
        detail(+c.dataset.id);
    }
};


// IMAGE RESIZING

function shrink(file) {

    return new Promise(r => {

        if (!file) return r('');

        const fr = new FileReader();

        fr.onload = () => {

            const im = new Image();

            im.onload = () => {

                const c = document.createElement('canvas');

                c.width = c.height = 160;

                const x = c.getContext('2d');

                const s = Math.min(im.width, im.height);

                x.drawImage(
                    im,
                    (im.width - s) / 2,
                    (im.height - s) / 2,
                    s,
                    s,
                    0,
                    0,
                    160,
                    160
                );

                r(c.toDataURL('image/jpeg', 0.8));
            };

            im.onerror = () => r('');

            im.src = fr.result;
        };

        fr.readAsDataURL(file);
    });
}


// ADD NEW MEMBER

$('#f').onsubmit = async e => {

    e.preventDefault();

    const days = $$('#dpick input:checked')
        .map(i => +i.value);

    const m = mk(
        Date.now(),
        $('#fn').value.trim(),
        $('#mn').value.trim(),
        $('#ln').value.trim(),
        $('#gender').value,
        $('#em').value,
        $('#ct').value,
        $('#ds').value,
        days,
        +$('#hr').value || 1
    );

    m.recs = [];

    m.photo = await shrink($('#photo').files[0]);

    M.push(m);

    save();

    e.target.reset();

    render();
};


// PIE CHART

function pieSvg(data) {

    const tot = data.reduce((a, d) => a + d.v, 0);

    if (!tot) {
        return '<small>No records yet.</small>';
    }

    let a = -Math.PI / 2;
    let out = '';

    data.forEach((d, i) => {

        const b = a + d.v / tot * Math.PI * 2;

        const x1 = 95 + 90 * Math.cos(a);
        const y1 = 95 + 90 * Math.sin(a);

        const x2 = 95 + 90 * Math.cos(b);
        const y2 = 95 + 90 * Math.sin(b);

        out += data.length === 1

            ? '<circle cx="95" cy="95" r="90" fill="' +
              COL[0] + '"/>'

            : '<path d="M95 95L' +
              x1 + ' ' + y1 +
              'A90 90 0 ' +
              (d.v / tot > 0.5 ? 1 : 0) +
              ' 1 ' +
              x2 + ' ' + y2 +
              'Z" fill="' +
              COL[i % 7] +
              '" stroke="var(--card)" stroke-width="2">' +

              '<title>' + d.l + ': ' + d.v + 'h</title>' +

              '</path>';

        a = b;
    });

    return '<div class="pie">' +

        '<svg viewBox="0 0 190 190">' +
        out +
        '</svg>' +

        '<div class="lg">' +

        data.map((d, i) =>
            '<div>' +

            '<i style="background:' + COL[i % 7] + '"></i>' +

            d.l + ': ' +
            d.v.toFixed(1) + 'h (' +
            Math.round(d.v / tot * 100) +
            '%)' +

            '</div>'
        ).join('') +

        '</div>' +

        '</div>';
}
// MEMBER DETAILS

function detail(id) {

    const m = M.find(x => x.id === id);

    if (!m) return;

    const by = {};

    m.recs.forEach(r => {

        const d = D[new Date(r.date + 'T00:00').getDay()];

        by[d] = (by[d] || 0) + r.hrs;
    });

    const rows = [...m.recs].sort((a, b) =>
        a.date < b.date ? 1 : -1
    );

    $('#mbox').innerHTML =

        '<div class="hd">' +

        '<img class="big" src="' + av(m) + '" alt="">' +

        '<div>' +

        '<h2 style="margin:0">' + esc(full(m)) + '</h2>' +

        '<small style="color:var(--mu)">' +

        m.gender + ' · ' +
        esc(m.email || 'no email') + ' · ' +
        esc(m.contact || 'no contact') +

        '</small>' +

        '</div>' +

        '<button class="btn ghost" id="x" style="margin-left:auto">' +
        'Close' +
        '</button>' +

        '</div>' +

        '<p style="color:var(--mu)">' +
        esc(m.desc || '') +
        '</p>' +

        '<h3>Working days</h3>' +

        '<div class="tags">' +

        D.map((d, i) =>
            '<span class="' +
            (m.days.includes(i) ? 'w' : '') +
            '">' + d + '</span>'
        ).join('') +

        '</div>' +

        '<h3>Hours by day</h3>' +

        pieSvg(
            Object.entries(by).map(([l, v]) => ({
                l,
                v
            }))
        ) +

        '<h3>All records ' +

        '<button class="btn" id="log" style="padding:5px 12px;font-size:.8rem;margin-left:8px">' +
        '+ Log today' +
        '</button>' +

        '</h3>' +

        '<div class="tw"><table>' +

        '<tr><th>Date</th><th>Day</th><th>Hours</th></tr>' +

        (
            rows.map(r =>
                '<tr>' +

                '<td>' + r.date + '</td>' +

                '<td>' +
                D[new Date(r.date + 'T00:00').getDay()] +
                '</td>' +

                '<td>' + r.hrs + '</td>' +

                '</tr>'
            ).join('')

            || '<tr><td colspan="3">No records</td></tr>'
        ) +

        '</table></div>';


    $('#modal').classList.add('on');

    $('#x').onclick = () => {
        $('#modal').classList.remove('on');
    };


    // LOG TODAY

    $('#log').onclick = () => {

        m.recs.push({
            date: new Date().toISOString().slice(0, 10),
            hrs: m.hrs
        });

        save();

        render();

        detail(id);
    };
}


// MODAL CLOSE

$('#modal').onclick = e => {

    if (e.target.id === 'modal') {
        e.target.classList.remove('on');
    }
};


// CALENDAR

let cur = new Date();

cur.setDate(1);

$('#pm').onclick = () => {

    cur.setMonth(cur.getMonth() - 1);

    drawCal();
};

$('#nm').onclick = () => {

    cur.setMonth(cur.getMonth() + 1);

    drawCal();
};


// DRAW CALENDAR

function drawCal() {

    const y = cur.getFullYear();
    const mo = cur.getMonth();

    const first = new Date(y, mo, 1).getDay();

    const n = new Date(y, mo + 1, 0).getDate();

    const td = new Date();

    $('#mt').textContent = cur.toLocaleString(
        'en',
        {
            month: 'long',
            year: 'numeric'
        }
    );

    let h = D.map(d =>
        '<div class="h">' + d + '</div>'
    ).join('');

    h += '<div class="h"></div>'.repeat(first);

    for (let d = 1; d <= n; d++) {

        const w = new Date(y, mo, d).getDay();

        const c = M.filter(m => m.days.includes(w)).length;

        const t =
            td.getFullYear() == y &&
            td.getMonth() == mo &&
            td.getDate() == d;

        h += '<div class="d' +
            (t ? ' t' : '') +
            '" data-w="' + w +
            '" data-d="' + d + '">' +

            d +

            (c ? '<sup>' + c + '</sup>' : '') +

            '</div>';
    }

    $('#cal').innerHTML = h;
}


// CALENDAR DATE CLICK

$('#cal').onclick = e => {

    const c = e.target.closest('.d');

    if (!c) return;

    $$('#cal .sel').forEach(x => {
        x.classList.remove('sel');
    });

    c.classList.add('sel');

    const l = M.filter(m =>
        m.days.includes(+c.dataset.w)
    );

    $('#calinfo').innerHTML =

        '<b style="color:var(--tx)">' +

        D[c.dataset.w] + ' ' + c.dataset.d +

        '</b>: ' +

        (
            l.map(m =>
                '<span class="chip" style="display:inline-flex;margin-right:10px" data-id="' +
                m.id + '">' +

                '<img src="' + av(m) + '" alt="">' +

                esc(full(m)) +

                '</span>'
            ).join('')

            || 'no members scheduled'
        );


    $$('#calinfo .chip').forEach(x => {

        x.onclick = () => {
            detail(+x.dataset.id);
        };

    });
};


// INITIALIZE APPLICATION

render();

route();
