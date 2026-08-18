/* Resolve card photo src. file:// files or BOOK_PHOTO_SRC data URIs in standalone. */
(function (global) {
  const PH = {
    m: "media/placeholders/person-m.png",
    f: "media/placeholders/person-f.png",
    place: "media/placeholders/place.png",
    church: "media/placeholders/church.png",
  };

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resolveSrc(rel) {
    const map = global.BOOK_PHOTO_SRC;
    if (map && rel && map[rel]) return map[rel];
    return rel;
  }

  function placeholderByKind(kind, sex) {
    if (kind === "person") {
      return String(sex || "").toUpperCase() === "F" ? PH.f : PH.m;
    }
    if (kind === "church") return PH.church;
    return PH.place;
  }

  function photoSrc(kind, obj) {
    obj = obj || {};
    if (obj.photo) return resolveSrc(obj.photo);
    return resolveSrc(placeholderByKind(kind, obj.sex));
  }

  function photoAlt(obj, name) {
    obj = obj || {};
    return obj.photo ? name || "" : "Фото не приложено";
  }

  function imgTag(src, alt) {
    return (
      '<img src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(alt) +
      '" onerror="this.removeAttribute(\'src\')">'
    );
  }

  function cardPhoto(kind, obj, name) {
    obj = obj || {};
    return (
      '<figure class="card-photo card-photo--' +
      kind +
      '">' +
      imgTag(photoSrc(kind, obj), photoAlt(obj, name)) +
      "</figure>"
    );
  }

  function listAvatar(kind, obj, name) {
    obj = obj || {};
    return (
      '<figure class="list-avatar list-avatar--' +
      kind +
      '">' +
      imgTag(photoSrc(kind, obj), photoAlt(obj, name)) +
      "</figure>"
    );
  }

  function coupleAvatars(core, fam) {
    if (!fam) return "";
    const people = (core && core.people) || {};
    const bits = [];
    function add(p) {
      if (!p) return;
      const label =
        (global.BookPersonName && global.BookPersonName.displayName(p, core)) || p.name || "";
      bits.push(listAvatar("person", p, label));
    }
    add(fam.husb ? people[fam.husb] : null);
    add(fam.wife ? people[fam.wife] : null);
    if (!bits.length) return "";
    return '<span class="list-avatars list-avatars--couple">' + bits.join("") + "</span>";
  }

  global.BookMedia = {
    photoSrc: photoSrc,
    cardPhoto: cardPhoto,
    listAvatar: listAvatar,
    coupleAvatars: coupleAvatars,
    placeholderByKind: placeholderByKind,
  };
})(typeof window !== "undefined" ? window : this);
