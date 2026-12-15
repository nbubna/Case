(function () {
  var groups = [
    {
      title: "Foundations",
      items: [
        { fn: "upper", value: "don't_stop_believin" },
        {
          fn: "lower",
          value: "DON'T KEEP 'EM!",
          suffix: ', "/", true',
          run: function (v) {
            return Case.lower(v, "/", true);
          },
        },
        { fn: "capital", value: "thisIsATestByNASAEngineers" },
      ],
    },
    {
      title: "Code Helpers",
      items: [
        { fn: "snake", value: "Hello, World! How's it going?" },
        { fn: "pascal", value: "http_api_response_parser" },
        {
          fn: "pascal",
          value: "http_api_response_parser",
          suffix: ', ["HTTP", "API"]',
          run: function (v) {
            return Case.pascal(v, ["HTTP", "API"]);
          },
        },
        { fn: "camel", value: "get-user-profile-by-id" },
        {
          fn: "camel",
          value: "get_oauth_token",
          suffix: ', ["OAuth"]',
          run: function (v) {
            return Case.camel(v, ["OAuth"]);
          },
        },
        { fn: "kebab", value: "MyAwesomeComponentName" },
        { fn: "header", value: "x_forwarded_for" },
        { fn: "constant", value: "useHTTP2Protocol" },
        { fn: "dot", value: "userAccountId" },
        { fn: "path", value: "api_v2_user_settings" },
        { fn: "flat", value: "my-package-name" },
      ],
    },
    {
      title: "UI Helpers",
      items: [
        { fn: "title", value: "the lord of the rings: a tale of two towers" },
        {
          fn: "title",
          value: "working with oauth and ios",
          suffix: ', ["OAuth", "iOS"]',
          run: function (v) {
            return Case.title(v, ["OAuth", "iOS"]);
          },
        },
        {
          fn: "sentence",
          value: "HEY! DID YOU BUY THE 12 OZ. CAN FOR BOB?",
          suffix: ', ["Bob"], ["oz"]',
          run: function (v) {
            return Case.sentence(v, ["Bob"], ["oz"]);
          },
        },
      ],
    },
    {
      title: "Utilities",
      items: [
        { fn: "of", value: "this_is_snake_case" },
        {
          fn: "of",
          value: "Room",
          suffix: ', { prefer: ["pascal"] }',
          run: function (v) {
            return Case.of(v, { prefer: ["pascal"] });
          },
        },
        {
          fn: "of",
          value: "HTTPClient",
          suffix: ', { acronyms: ["HTTP"] }',
          run: function (v) {
            return Case.of(v, { acronyms: ["HTTP"] });
          },
        },
        {
          fn: "of",
          value: "Hello there, Bob!",
          suffix: ', ["Bob"]',
          run: function (v) {
            return Case.of(v, ["Bob"]);
          },
        },
        { fn: "flip", value: "tOGGLE cAPS lOCK!" },
        { fn: "alternate", value: "Hello, World!" },
        { fn: "random", value: "The quick brown fox jumps over the lazy dog." },
      ],
    },
    {
      title: "Acronyms",
      items: [
        {
          fn: "acronym",
          value: "HTTP, API, OAuth, iOS",
          note: "Register comma-separated acronyms, then re-run pascal, camel, or capital above.",
          run: function (v) {
            Case._.acronyms.clear();
            var words = v
              .split(",")
              .map(function (w) {
                return w.trim();
              })
              .filter(Boolean);
            if (words.length) {
              Case.acronym.apply(Case, words);
              return "Registered: " + words.join(", ");
            }
            return "Cleared all acronyms";
          },
        },
      ],
    },
  ];

  function formatResult(result, isStatus) {
    if (isStatus) return result;
    if (result === undefined) return "undefined";
    return "'" + result + "'";
  }

  function init() {
    var root = document.getElementById("case-demo");
    if (!root || typeof window.Case === "undefined") return;

    var runners = [];

    var toolbar = document.createElement("div");
    toolbar.className = "case-demo-toolbar";
    toolbar.innerHTML =
      '<span class="case-demo-hint">Edit any input and press <kbd>Enter</kbd> or click <strong>↵</strong> to run.</span>' +
      '<button type="button" class="case-demo-run-all">Run All</button>';
    root.appendChild(toolbar);

    groups.forEach(function (group) {
      var heading = document.createElement("h4");
      heading.className = "case-demo-group";
      heading.textContent = group.title;
      root.appendChild(heading);

      group.items.forEach(function (item) {
        var form = document.createElement("form");
        form.className = "case-demo-row";

        var expr = document.createElement("div");
        expr.className = "case-demo-expr";

        var prefix = document.createElement("label");
        prefix.className = "case-demo-fn";
        prefix.textContent = "Case." + item.fn + "(";

        var input = document.createElement("input");
        input.type = "text";
        input.className = "case-demo-input";
        input.value = item.value;
        input.setAttribute("aria-label", "Case." + item.fn + " input");
        input.spellcheck = false;

        var close = document.createElement("span");
        close.className = "case-demo-close";
        close.textContent = (item.suffix || "") + ")";

        var btn = document.createElement("button");
        btn.type = "submit";
        btn.className = "case-demo-send";
        btn.title = "Run Case." + item.fn + " (Enter)";
        btn.setAttribute("aria-label", "Run Case." + item.fn);
        btn.textContent = "↵";

        var out = document.createElement("output");
        out.className = "case-demo-output case-demo-empty";
        out.textContent = "";

        function execute() {
          var res = item.run ? item.run(input.value) : Case[item.fn](input.value);
          out.textContent = formatResult(res, Boolean(item.note));
          out.classList.remove("case-demo-empty");
          out.classList.toggle("case-demo-undef", res === undefined);
        }

        form.addEventListener("submit", function (e) {
          e.preventDefault();
          execute();
        });

        runners.push(execute);

        expr.appendChild(prefix);
        expr.appendChild(input);
        expr.appendChild(close);
        expr.appendChild(btn);
        form.appendChild(expr);
        form.appendChild(out);

        if (item.note) {
          var note = document.createElement("div");
          note.className = "case-demo-note";
          note.textContent = item.note;
          form.appendChild(note);
        }

        root.appendChild(form);
      });
    });

    toolbar.querySelector(".case-demo-run-all").addEventListener("click", function () {
      runners.forEach(function (fn) {
        fn();
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
