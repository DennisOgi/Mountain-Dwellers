/* =====================================================================
   MOUNTAIN DWELLERS — SITE SETTINGS
   ---------------------------------------------------------------------
   This is the ONLY file the team needs to edit week-to-week.
   Everything marked  ✏️  is placeholder content: replace it with the
   real details before the site goes live.
   ===================================================================== */

window.MD_CONFIG = {

  church: {
    name: "Mountain Dwellers",
    tagline: "A house of prayer on the highest place",
    email: "hello@mountaindwellers.org",            // ✏️
    phone: "+000 000 000 0000",                       // ✏️
    address: "Meeting venue, City, Country",         // ✏️
    mapsUrl: "https://maps.google.com/?q=Mountain+Dwellers", // ✏️
  },

  /* ---------------- Weekly gatherings ----------------
     day: 0 = Sunday, 1 = Monday … 6 = Saturday
     start / end: 24h "HH:MM" in your local time
     utcOffset: your time zone offset from UTC, e.g. "+01:00"
     `live: true` gatherings switch the site into "LIVE NOW" mode
     automatically during that time window.                         */
  utcOffset: "+01:00",                                // ✏️
  timezoneLabel: "WAT",                               // ✏️
  services: [
    { name: "Sunday Worship",  day: 0, start: "09:00", end: "11:30", live: true,
      note: "Worship, the Word & the table" },                        // ✏️
    { name: "Prayer O'Clock",  day: 3, start: "18:00", end: "19:30", live: true,
      note: "Midweek prayer & intercession" },                        // ✏️
    { name: "Bible Study",     day: 5, start: "18:00", end: "19:00", live: false,
      note: "Going deeper, together" },                               // ✏️
  ],

  /* ---------------- Live streaming ----------------
     Zoom: paste the recurring meeting link, ID & passcode.
     Facebook: your page URL. On a service day, paste the live video's
     URL into `facebookLiveVideoUrl` and the stream will play right on
     the site. Leave it empty and visitors get a button to Facebook.
     YouTube (optional): if you ever stream to YouTube, set
     youtube.channelId below and `youtubeLive: true` to auto-embed it. */
  live: {
    zoomUrl: "https://zoom.us/j/0000000000",          // ✏️
    zoomMeetingId: "000 0000 0000",                   // ✏️
    zoomPasscode: "000000",                           // ✏️
    facebookPageUrl: "https://www.facebook.com/",     // ✏️ e.g. https://www.facebook.com/mountaindwellers
    facebookLiveVideoUrl: "",                         // ✏️ paste each week, e.g. https://www.facebook.com/mountaindwellers/videos/1234567890
    youtubeLive: false,
    forceLive: false,                                 // set true to show LIVE NOW outside service hours
  },

  /* ---------------- YouTube sermon library ----------------
     OPTION A (automatic, recommended): add your channelId and a
     YouTube Data API v3 key (restrict it to your website's domain in
     Google Cloud Console). New uploads appear on the site by themselves.

     OPTION B (manual): leave apiKey empty and list sermons in `sermons`
     below. `id` is the part after "watch?v=" in a YouTube link.

     If neither is filled in, the site shows sample sermons so the
     design can be reviewed.                                          */
  youtube: {
    channelUrl: "https://www.youtube.com/",           // ✏️ e.g. https://www.youtube.com/@mountaindwellers
    channelId: "",                                    // ✏️ starts with "UC…"
    apiKey: "",                                       // ✏️ optional
    maxResults: 24,
  },

  sermons: [
    // { id: "dQw4w9WgXcQ", title: "The Highest Place", speaker: "Pastor Name",
    //   date: "2026-12-06", series: "Ascent", scripture: "Isaiah 2:1-5" },
  ],

  /* ---------------- Giving ----------------
     Each entry becomes a card with one-tap "copy" buttons.          */
  giving: {
    note: "Please use your name and purpose (e.g. “Tithe”, “Offering”, “Building”) as the transfer reference.",
    accounts: [
      { label: "Tithes & Offerings", bank: "Bank Name", accountName: "Mountain Dwellers",
        accountNumber: "0000000000", currency: "Local currency", extra: [] },            // ✏️
      { label: "Building & Missions", bank: "Bank Name", accountName: "Mountain Dwellers",
        accountNumber: "0000000000", currency: "Local currency", extra: [] },            // ✏️
      { label: "International (USD)", bank: "Bank Name", accountName: "Mountain Dwellers",
        accountNumber: "0000000000", currency: "USD",
        extra: [ { k: "SWIFT / BIC", v: "XXXXXXXX" }, { k: "Bank address", v: "Bank branch address" } ] }, // ✏️
    ],
  },

  socials: {
    youtube: "https://www.youtube.com/",              // ✏️
    facebook: "https://www.facebook.com/",            // ✏️
    instagram: "https://www.instagram.com/",          // ✏️
  },
};
