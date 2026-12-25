/* global $, prec, seq, choice, repeat, repeat1, optional, token, field */

const tokens = {
  /// common tokens
  _whitespace: /[ \t\r]+/,
  // Lines holding only blanks belong to the line break, which keeps mindmap indentation apart.
  _newline: /\n([ \t\r]*\n)*/,
  // Takes the blank lines that follow, as a line break does.
  comment: /%%([^\{\n].*)?\n([ \t\r]*\n)*/,
  _md_start: /"`/,
  _md_end: /`"/,

  type_directive: /[^%}:]*/,

  /// tokens in
  direction_tb: kwd("direction tb"),
  direction_bt: kwd("direction bt"),
  direction_rl: kwd("direction rl"),
  direction_lr: kwd("direction lr"),

  // rest: /(?:[:]?(?:no)?wrap:)?[^#\n;]*/,
  // `#...;` is an entity code, so its `;` does not end the text.
  _sequence_rest_text: /([^#\n;]|#[a-zA-Z0-9]+;|#)+/,
  // tree-sitter doesn't support negative lookahead
  // TODO: Replicate more precise rule
  // sequence_actor: /[^\+\->:\n,;]+((?!(\-x|\-\-x|\-\)|\-\-\)))[\-]*[^\+\->:\n,;]+)*/,
  // A `-` or `<` stays in a name unless it can start an arrow.
  _sequence_actor_word:
    /([^ +<>:\n,;\-@]|<[^ +<>:\n,;\-@]|@[^ +<>:\n,;\-{])([^ +<>:\n,;\-@]|<[^ +<>:\n,;\-@]|@[^ +<>:\n,;\-{]|-[^ +<>:\n,;\-x)|\\\/@])*/,
  solid_arrow: "->>",
  dotted_arrow: "-->>",
  solid_open_arrow: "->",
  dotted_open_arrow: "-->",
  solid_cross: "-x",
  dotted_cross: "--x",
  bidirectional_solid_arrow: "<<->>",
  bidirectional_dotted_arrow: "<<-->>",
  solid_point: "-)",
  dotted_point: "--)",
  sequence_signal_plus_sign: "+",
  sequence_signal_minus_sign: "-",
  note_placement_left: kwd("left of"),
  note_placement_right: kwd("right of"),

  /// tokens in class diagram
  _class_name: /[\p{L}\p{N}_]+([-.][\p{L}\p{N}_]+)*/,
  _alpha_num_token: /[\p{L}\p{N}_~!?]+/,
  _member_punctuation: /([^\s\p{L}\p{N}_~!?(){}<>*$;"]|[*$][^\s{}()<>;"*$])+/,
  // A `-` inside a flow chart id is part of it; two of them, or one before a dot, start a link.
  _flow_id: /[\p{L}\p{N}_~!?]+([-.][\p{L}\p{N}_~!?]+)*/,
  _bquote_string: /`[^`]+`/,
  _dquote_string: /"[^"]+"/,

  class_reltype_aggregation: "o",
  class_reltype_extension: choice("<|", "|>"),
  class_reltype_composition: "*",
  class_reltype_dependency: choice("<", ">"),
  class_reltype_lollipop: "()",
  class_linetype_solid: "--",
  class_linetype_dotted: "..",
  class_label: /[^\n;]+/,

  /// tokens in state diagram
  state_name: choice(
    "[*]", // initial/final state
    /[_\p{L}\p{N}]+(-[_\p{L}\p{N}]+)*/,
  ),
  state_arrow: "-->",
  state_description: /([^\n;#]|#[a-zA-Z0-9]+;|#)+/,
  state_hide_empty_description: kwd("hide empty description"),
  state_id: /[^:\n\s\-\{]+/,
  state_division: "--",
  state_annotation_fork: choice(
    token.immediate(seq("<<", kwd("fork"), ">>")),
    token.immediate(seq("[[", kwd("fork"), "]]")),
  ),
  state_annotation_join: choice(
    token.immediate(seq("<<", kwd("join"), ">>")),
    token.immediate(seq("[[", kwd("join"), "]]")),
  ),
  state_annotation_choice: choice(
    token.immediate(seq("<<", kwd("choice"), ">>")),
    token.immediate(seq("[[", kwd("choice"), "]]")),
  ),

  /// tokens in Gantt chart
  gantt_meta_format: /[^\n;]+/,
  // gantt_task_text: /[^#:\n;]+/,
  _gantt_task_word: /[^:\n;\s]+/,
  gantt_task_data: /[^\n;]+/,

  /// tokens in pie chart
  pie_showdata: kwd("showdata"),
  pie_title: /[^\n;#]+/,
  pie_label: choice(/"[^"]*"/, /'[^']*'/),
  pie_value: /[\s]*[+-]?[\d]+(\.[\d]+)?/,

  /// tokens in flow chart
  flowchart_direction_lr: choice(kwd("lr"), kwd("br"), ">"),
  flowchart_direction_rl: choice(kwd("rl"), "<"),
  flowchart_direction_tb: choice(kwd("tb"), kwd("td"), "v"),
  flowchart_direction_bt: choice(kwd("bt"), "^"),

  // A lone `-`, `/` or `\` is its own token, so that the longer closing brackets win over it.
  flow_text_literal: repeat1(choice(/([^\[\](){}|"\s\/\\\-]|[\/\\\-][^\[\](){}|"\s\/\\\-])+/, /[\/\\\-]/)),
  flow_text_quoted: /"[^"]*"/,

  // 適当
  flow_link_arrow: choice(/[xo<]?--+[-xo>]/, /[xo<]?==+[=xo>]/, /[xo<]?-?\.+-[xo>]?/, /~~~+/),
  flow_link_id: /[\p{L}\p{N}_\-]+@/,
  _quoted: /"[^"]*"/,
  _line_text: /[^\n;"]+/,
  flow_link_arrow_start: choice(/[xo<]?--+/, /[xo<]?==+/, /[xo<]?-\.+/),

  /// tokens in ER diagram
  _er_word: /"[^"]*"/,
  _er_alphanum: /[\p{L}_*][\p{L}\p{N}\-_.]*/,
  _er_attribute_word: /`[^`\n]*`|[\p{L}_*][\p{L}\p{N}\-_.*]*(\([^)\n]*\))?(\[[^\]\n]*\])*(~[^~\n]*~)?/,

  er_cardinarity_zero_or_one: choice("|o", "o|", "one or zero", "zero or one"),
  er_cardinarity_zero_or_more: choice("}o", "o{", "zero or more", "zero or many", "many(0)", "0+", "many"),
  er_cardinarity_one_or_more: choice("}|", "|{", "one or more", "one or many", "many(1)", "1+"),
  er_cardinarity_only_one: choice("||", "only one", "1", "one"),
  er_reltype_non_identifying: choice("..", ".-", "-.", "optionally to"),
  er_reltype_identifying: choice("--", "to"),

  er_attribute_key_type_pk: kwd("pk"),
  er_attribute_key_type_fk: kwd("fk"),
  er_attribute_key_type_uk: kwd("uk"),

  // tokens in mindmap diagram
  // Starts with neither a blank, which is indentation, nor `%%`, which is a comment.
  _mindmap_text: /([^(){}\[\]\n\r \t%]|%[^%(){}\[\]\n\r])[^(){}\[\]\n\r]*/,
};

const tokensFunc = Object.fromEntries(Object.entries(tokens).map(([k, v]) => [k, (_) => v]));

module.exports = grammar({
  /// meta information
  name: "mermaid",

  extras: ($) => [$._whitespace, $.comment],

  supertypes: ($) => [
    $._direction,
    $._flowchart_direction,

    $._sequence_stmt,
    $._class_stmt,
    $._state_stmt,
    $._gantt_stmt,
    $._pie_stmt,
    $._flow_stmt,
    $._er_stmt,

    $._class_reltype,
    $._class_linetype,
    $._state_annotation,
    $._flow_link,
    $._flow_vertex_kind,
    $._er_cardinarity,
    $._er_reltype,
    $._er_attribute_key_type,
  ],

  rules: {
    /// source file, common
    source_file: ($) =>
      seq(
        optional($._config),
        repeat(choice($.directive, $._newline)),
        choice(
          $.diagram_sequence,
          $.diagram_class,
          $.diagram_state,
          $.diagram_gantt,
          $.diagram_pie,
          $.diagram_flow,
          $.diagram_er,
          $.diagram_mindmap,
          $.diagram_packet,
          $.diagram_other,
        ),
      ),

    config: (_) => token(repeat(seq(choice(/[^-\n][^\n]*/, /-[^-\n][^\n]*/, /--[^-\n][^\n]*/), "\n"))),

    _config: ($) => seq(token(seq("---", optional("\r"), "\n")), $.config, token(seq("---", optional("\r"), "\n"))),

    directive: ($) => seq("%%{", $.type_directive, alias(/[^%]*\}%%/, $.arg_directive)),

    // accessibility statements, accepted by every diagram
    _accessibility: ($) => choice($.acc_title, $.acc_description),
    acc_title: ($) => seq("accTitle", ":", optional(alias($._acc_line, $.acc_text))),
    acc_description: ($) =>
      choice(
        seq("accDescr", ":", optional(alias($._acc_line, $.acc_text))),
        seq("accDescr", "{", optional(alias($._acc_block, $.acc_text)), "}"),
      ),
    _acc_line: (_) => token(/[^\n]+/),
    _acc_block: (_) => token(/[^}]+/),

    // `classDef`, `class`, `style` and friends, shared by the flow, state and ER diagrams
    stmt_class_def: ($) => prec.right(seq("classDef", $.target_list, $.style_text, optional(";"))),
    stmt_class: ($) => seq("class", $.target_list, alias($._flow_id, $.class_style_name)),
    stmt_style: ($) => prec.right(seq("style", $.target_list, $.style_text, optional(";"))),
    stmt_link_style: ($) => seq("linkStyle", $.target_list, $.style_text),
    stmt_click: ($) => seq("click", alias($._flow_id, $.click_target), $.click_action),
    target_list: ($) => sep(alias($._flow_id, $.target), ","),
    click_action: ($) => repeat1(choice($._quoted, $._line_text)),
    style_text: (_) => token(/[^\n;]+/),
    _class_suffix: ($) => seq(":::", alias($._flow_id, $.class_style_name)),

    _direction: ($) => choice($.direction_tb, $.direction_bt, $.direction_rl, $.direction_lr),

    // Diagram types without a grammar of their own: the header, then opaque lines.
    diagram_other: ($) => seq($.diagram_type, repeat(choice($.diagram_line, $._newline))),
    diagram_type: (_) =>
      token(
        prec(
          2,
          new RegExp(
            `(${[
              "agentflow",
              "architecture",
              "block",
              "c4",
              "C4Component",
              "C4Container",
              "C4Context",
              "C4Deployment",
              "C4Dynamic",
              "cynefin",
              "eventmodeling",
              "gitGraph",
              "info",
              "ishikawa",
              "journey",
              "kanban",
              "quadrantChart",
              "radar",
              "railroad",
              "railroad-abnf",
              "railroad-ebnf",
              "railroad-peg",
              "requirement",
              "requirementDiagram",
              "sankey",
              "swimlane",
              "timeline",
              "treemap",
              "treeView",
              "usecase",
              "venn",
              "wardley",
              "xychart",
              "zenuml",
            ].join("|")})(-beta)?`,
          ),
        ),
      ),
    diagram_line: (_) => token(/[^\n]+/),

    /// sequence diagram
    diagram_sequence: ($) => seq(kwd("sequenceDiagram"), repeat(choice($._sequence_stmt, $._newline))),

    _sequence_stmt: ($) =>
      choice(
        $.sequence_stmt_participant,
        $.sequence_stmt_actor,
        $.sequence_stmt_signal,
        $.sequence_stmt_autonumber,
        $.sequence_stmt_activate,
        $.sequence_stmt_deactivate,
        $.sequence_stmt_note,
        $.sequence_stmt_links,
        $.sequence_stmt_link,
        $.sequence_stmt_properties,
        $.sequence_stmt_details,
        $.sequence_stmt_title,
        $.sequence_stmt_loop,
        $.sequence_stmt_rect,
        $.sequence_stmt_opt,
        $.sequence_stmt_alt,
        $.sequence_stmt_par,
        $.sequence_stmt_critical,
        $.sequence_stmt_break,
        $.sequence_stmt_box,
        $.sequence_stmt_create,
        $.sequence_stmt_destroy,
        $._accessibility,
      ),

    _sequence_participant_type: ($) => choice(kwd("participant"), kwd("actor")),

    sequence_stmt_participant: ($) =>
      seq(
        $._sequence_participant_type,
        $.sequence_actor,
        optional($.shape_data),
        optional(seq(kwd("as"), alias($._sequence_rest_text, $.sequence_alias))),
        $._newline,
      ),
    sequence_stmt_actor: ($) =>
      seq(
        kwd("sequence_actor"),
        $.sequence_actor,
        optional(seq(kwd("as"), alias($._sequence_rest_text, $.sequence_alias))),
        $._newline,
      ),
    sequence_actor: ($) => repeat1($._sequence_actor_word),
    shape_data: ($) => seq("@{", repeat(choice($._quoted, /'[^']*'/, /[^}"']+/)), "}"),

    sequence_stmt_create: ($) => seq(blankKwd("create"), choice($.sequence_stmt_participant, $._sequence_create_bare)),
    _sequence_create_bare: ($) => seq($.sequence_actor, $._newline),
    sequence_stmt_destroy: ($) => seq(blankKwd("destroy"), $.sequence_actor, $._newline),

    sequence_stmt_signal: ($) =>
      seq(
        $.sequence_actor,
        $.sequence_signal_type,
        optional(choice($.sequence_signal_plus_sign, $.sequence_signal_minus_sign)),
        $.sequence_actor,
        ":",
        optional($.sequence_text),
        $._newline,
      ),
    sequence_signal_type: ($) =>
      choice(
        $.solid_arrow,
        $.dotted_arrow,
        $.solid_open_arrow,
        $.dotted_open_arrow,
        $.solid_cross,
        $.dotted_cross,
        $.solid_point,
        $.dotted_point,
        $.bidirectional_solid_arrow,
        $.bidirectional_dotted_arrow,
      ),
    sequence_text: ($) => $._sequence_rest_text,

    sequence_stmt_autonumber: ($) =>
      prec.right(seq(kwd("autonumber"), optional(choice("off", seq($._number, optional($._number)))))),
    _number: (_) => token(/[0-9]*\.?[0-9]+/),
    sequence_stmt_activate: ($) => seq(kwd("activate"), $.sequence_actor, $._newline),
    sequence_stmt_deactivate: ($) => seq(kwd("deactivate"), $.sequence_actor, $._newline),

    sequence_stmt_note: ($) =>
      seq(
        kwd("note "),
        choice(
          seq($.sequence_note_placement, $.sequence_actor),
          seq(kwd("over"), $.sequence_actor, optional(seq(",", $.sequence_actor))),
        ),
        ":",
        $.sequence_text,
        $._newline,
      ),

    sequence_stmt_links: ($) => seq(kwd("links"), $.sequence_actor, ":", $.sequence_text),
    sequence_stmt_link: ($) => seq(kwd("link"), $.sequence_actor, ":", $.sequence_text),
    sequence_stmt_properties: ($) => seq(kwd("properties"), $.sequence_actor, ":", $.sequence_text),
    sequence_stmt_details: ($) => seq(kwd("details"), $.sequence_actor, ":", $.sequence_text),

    sequence_note_placement: ($) => choice($.note_placement_left, $.note_placement_right),

    sequence_stmt_title: ($) => seq(kwd("title"), optional(":"), alias($._sequence_rest_text, $.title), $._newline),

    sequence_stmt_loop: ($) =>
      seq(
        kwd("loop"),
        optional($.sequence_text),
        $._newline,
        optional(alias($._sequence_subdocument, $.sequence_stmt_loop_inner)),
        kwd("end"),
      ),
    sequence_stmt_rect: ($) =>
      seq(
        kwd("rect"),
        optional($.sequence_text),
        $._newline,
        optional(alias($._sequence_subdocument, $.sequence_stmt_rect_inner)),
        kwd("end"),
      ),
    sequence_stmt_opt: ($) =>
      seq(
        kwd("opt"),
        optional($.sequence_text),
        $._newline,
        optional(alias($._sequence_subdocument, $.sequence_stmt_opt_inner)),
        kwd("end"),
      ),
    _sequence_subdocument: ($) => repeat1(choice($._sequence_stmt, $._newline)),

    sequence_stmt_alt: ($) =>
      seq(
        kwd("alt"),
        optional($.sequence_text),
        $._newline,
        optional(alias($._sequence_subdocument, $.sequence_stmt_alt_branch)),
        repeat(
          seq(
            kwd("else"),
            optional($.sequence_text),
            $._newline,
            optional(alias($._sequence_subdocument, $.sequence_stmt_alt_branch)),
          ),
        ),
        kwd("end"),
      ),

    sequence_stmt_par: ($) =>
      seq(
        kwd("par"),
        optional($.sequence_text),
        $._newline,
        alias($._sequence_subdocument, $.sequence_stmt_alt_branch),
        repeat(
          seq(
            kwd("and"),
            optional($.sequence_text),
            $._newline,
            alias($._sequence_subdocument, $.sequence_stmt_alt_branch),
          ),
        ),
        kwd("end"),
      ),

    sequence_stmt_critical: ($) =>
      seq(
        choice(seq(blankKwd("critical"), optional($.sequence_text), $._newline), lineKwd("critical")),
        optional(alias($._sequence_subdocument, $.sequence_stmt_alt_branch)),
        repeat(
          seq(
            kwd("option"),
            optional($.sequence_text),
            $._newline,
            optional(alias($._sequence_subdocument, $.sequence_stmt_alt_branch)),
          ),
        ),
        kwd("end"),
      ),
    sequence_stmt_break: ($) =>
      seq(
        choice(seq(blankKwd("break"), optional($.sequence_text), $._newline), lineKwd("break")),
        optional(alias($._sequence_subdocument, $.sequence_stmt_break_inner)),
        kwd("end"),
      ),
    sequence_stmt_box: ($) =>
      seq(
        choice(seq(blankKwd("box"), optional($.sequence_text), $._newline), lineKwd("box")),
        optional(alias($._sequence_subdocument, $.sequence_stmt_box_inner)),
        kwd("end"),
      ),

    /// class diagram
    diagram_class: ($) =>
      seq(
        choice(kwd("classDiagram-v2"), kwd("classDiagram")),
        optional(seq($._newline, optional(seq(sep($._class_stmt, $._newlines), optional($._newlines))))),
        // repeat(choice($._class_stmt, $._newline))
      ),

    _class_stmt: ($) =>
      choice(
        $.class_stmt_relation,
        $.class_stmt_class,
        $.class_stmt_method,
        $.class_stmt_annotation,
        $.class_stmt_namespace,
        $.class_stmt_note,
        $.class_stmt_direction,
        $.class_stmt_interaction,
        $.stmt_class_def,
        $.stmt_style,
        $._accessibility,
      ),

    class_stmt_namespace: ($) =>
      seq(
        "namespace",
        $.class_name,
        optional($.class_display_label),
        "{",
        optional($._newlines),
        optional(seq(sep($._class_stmt, $._newlines), optional($._newlines))),
        "}",
      ),
    class_display_label: ($) => seq("[", alias($._quoted, $.class_label), "]"),
    class_stmt_note: ($) => seq("note", optseq("for", $.class_name), alias($._quoted, $.note_content)),
    class_stmt_direction: ($) => seq("direction", choice("TB", "TD", "BT", "RL", "LR")),
    class_stmt_interaction: ($) =>
      seq(choice("click", "link", "callback", "cssClass"), choice($.class_name, $._quoted), $.click_action),

    class_stmt_relation: ($) =>
      seq(
        $.class_name,
        optional($._class_suffix),
        optional(alias($._dquote_string, $.cardinality)),
        $.class_relation,
        optional(alias($._dquote_string, $.cardinality)),
        $.class_name,
        optional($._class_suffix),
        optseq(":", optional($.class_label)),
      ),
    class_name: ($) => seq($.class_name_body, optional($.class_generics)),
    class_name_body: ($) => seq(repeat($._class_name), choice($._class_name, $._bquote_string)),
    class_generics: ($) => seq("~", alias(/[^~]+/, $.class_name), "~"),
    class_relation: ($) => seq(optional($._class_reltype), $._class_linetype, optional($._class_reltype)),
    _class_reltype: ($) =>
      choice(
        $.class_reltype_aggregation,
        $.class_reltype_extension,
        $.class_reltype_composition,
        $.class_reltype_dependency,
        $.class_reltype_lollipop,
      ),
    _class_linetype: ($) => choice($.class_linetype_solid, $.class_linetype_dotted),

    class_stmt_class: ($) =>
      seq(
        "class",
        $.class_name,
        optional($.class_display_label),
        optional($.class_annotation_line),
        optional($._class_suffix),
        optseq(
          "{",
          optional($._newlines),
          optional(seq(sep(choice($.class_method_line, $.class_annotation_line), $._newlines), optional($._newlines))),
          "}",
        ),
      ),
    class_method_line: ($) =>
      seq(
        optional(
          choice(
            alias("+", $.class_visibility_public),
            alias("-", $.class_visibility_private),
            alias("#", $.class_visibility_protected),
            alias("~", $.class_visibility_internal),
          ),
        ),
        repeat1(choice("(", ")", "<", ">", $._alpha_num_token, $._member_punctuation, $._quoted)),
        optional(choice(alias("*", $.class_classifier_abstract), alias("$", $.class_classifier_static))),
      ),
    class_annotation_line: ($) => seq("<<", alias($._alpha_num_token, $.annotation), ">>"),

    class_stmt_method: ($) => seq($.class_name, ":", $.class_method_line),

    class_stmt_annotation: ($) => seq("<<", alias($._alpha_num_token, $.annotation), ">>", $.class_name),
    // class_stmt_click: $ => seq(),
    // class_stmt_css: $ => seq(),

    /// state diagram
    diagram_state: ($) =>
      seq(
        choice(kwd("stateDiagram"), kwd("stateDiagram-v2")),
        optional($._newlines),
        sep($._state_stmt, $._newline),
        optional($._newlines),
      ),
    _state_stmt: ($) =>
      choice(
        // s1
        // s1: foo
        // state "foo" as s1
        $.state_stmt_simple,

        // s1 --> s2
        $.state_stmt_arrow,

        // state s1 { ... }
        $.state_stmt_composite,

        // state s1 <<join>>
        $.state_stmt_annotation,
        $.state_stmt_hide_empty_description,
        $.state_division,
        $.state_note,
        $._direction,
        $.stmt_class_def,
        $.stmt_class,
        $.stmt_style,
        $.stmt_click,
        $.state_stmt_scale,
        $._accessibility,
      ),
    state_stmt_scale: (_) => token(prec(1, /scale[ \t]+[0-9]+([ \t]+width)?/)),

    state_stmt_simple: ($) =>
      choice(
        seq($.state_name, optional($._class_suffix), optseq(":", $.state_description)),
        seq(kwd("state "), choice($.state_alias, seq($.state_name, optseq(":", $.state_description)))),
        seq(kwd("state "), alias($._dquote_string, $.state_description)),
      ),

    state_stmt_arrow: ($) =>
      seq(
        $.state_name,
        optional($._class_suffix),
        $.state_arrow,
        $.state_name,
        optional($._class_suffix),
        optseq(":", optional($.state_description)),
      ),

    state_stmt_composite: ($) =>
      seq(kwd("state "), choice($.state_name, $.state_alias), optseq(kwd("as"), $.state_id), $.state_composite_body),
    state_composite_body: ($) =>
      seq("{", optional($._newlines), sep($._state_stmt, optional($._newlines)), optional($._newlines), "}"),

    state_stmt_annotation: ($) => seq(kwd("state "), $.state_name, $._state_annotation),

    state_alias: ($) => seq(alias($._dquote_string, $.state_description), kwd("as"), $.state_id),

    state_stmt_hide_empty_description: ($) => $.state_hide_empty_description,

    _state_annotation: ($) => choice($.state_annotation_fork, $.state_annotation_join, $.state_annotation_choice),

    state_note: ($) => choice($._state_floating_note, $._state_placed_note),
    _state_floating_note: ($) => seq(kwd("note "), alias($._dquote_string, $.note_content), kwd("as"), $.state_id),
    _state_placed_note: ($) =>
      seq(
        kwd("note "),
        $.state_note_placement,
        $.state_name,
        choice(
          seq(":", optional(alias($.state_description, $.note_content))),
          seq($._newline, optional(alias($._state_note_lines, $.note_content)), $._state_note_end),
        ),
      ),
    _state_note_lines: ($) => repeat1(seq(alias($._state_note_line, "note_line"), $._newline)),
    _state_note_line: (_) => token(/[^ \t\r\n][^\n]*/),
    _state_note_end: (_) => token(prec(1, /[eE][nN][dD] [nN][oO][tT][eE]/)),
    state_note_placement: ($) => choice($.note_placement_left, $.note_placement_right),

    /// Gantt chart
    diagram_gantt: ($) => seq(kwd("gantt"), $._newline, repeat(choice($._gantt_stmt, $._newline))),

    _gantt_stmt: ($) =>
      choice(
        $.gantt_stmt_dateformat,
        $.gantt_stmt_inclusiveenddates,
        $.gantt_stmt_topaxis,
        $.gantt_stmt_axisformat,
        $.gantt_stmt_includes,
        $.gantt_stmt_excludes,
        $.gantt_stmt_todaymarker,
        $.gantt_stmt_title,
        $.gantt_stmt_section,
        $.gantt_stmt_task,
        $.gantt_stmt_setting,
        $.stmt_click,
        $._accessibility,
      ),
    // Only a setting's own values make it one; otherwise the word starts a task name.
    gantt_stmt_setting: ($) =>
      choice(
        seq("weekday", alias(/monday|tuesday|wednesday|thursday|friday|saturday|sunday/, $.gantt_setting)),
        seq("weekend", alias(/friday|saturday/, $.gantt_setting)),
        seq("tickInterval", alias(/[0-9]+[a-z]+/, $.gantt_setting)),
        seq("displayMode", alias("compact", $.gantt_setting)),
      ),
    gantt_task_text: ($) =>
      choice(
        repeat1($._gantt_task_word),
        seq(choice("weekday", "weekend", "tickInterval", "displayMode"), repeat($._gantt_task_word)),
      ),

    gantt_stmt_dateformat: ($) => seq(kwd("dateformat"), alias($.gantt_meta_format, $.gantt_date_format)),
    gantt_stmt_inclusiveenddates: ($) => seq(kwd("inclusiveenddates"), alias($.gantt_meta_format, $.gantt_end_dates)),
    gantt_stmt_topaxis: ($) => seq(kwd("topaxis"), alias($.gantt_meta_format, $.gantt_top_axis)),
    gantt_stmt_axisformat: ($) => seq(kwd("axisformat"), alias($.gantt_meta_format, $.gantt_axis_format)),
    gantt_stmt_includes: ($) => seq(kwd("includes"), alias($.gantt_meta_format, $.gantt_includes)),
    gantt_stmt_excludes: ($) => seq(kwd("excludes"), alias($.gantt_meta_format, $.gantt_excludes)),
    gantt_stmt_todaymarker: ($) => seq(kwd("todaymarker"), alias($.gantt_meta_format, $.gantt_today_marker)),
    gantt_stmt_title: ($) => seq(kwd("title"), alias($.gantt_meta_format, $.gantt_title)),
    gantt_stmt_section: ($) => seq(kwd("section"), alias($.gantt_meta_format, $.gantt_section)),

    gantt_stmt_task: ($) => seq($.gantt_task_text, ":", $.gantt_task_data),

    /// pie chart
    diagram_pie: ($) => seq(kwd("pie"), optional($.pie_showdata), repeat(choice($._pie_stmt, $._newline))),

    _pie_stmt: ($) => choice($.pie_stmt_title, $.pie_stmt_element, $._accessibility),

    pie_stmt_title: ($) => seq(kwd("title"), optional($.pie_title)),

    pie_stmt_element: ($) => seq($.pie_label, ":", $.pie_value),

    /// flow chart
    diagram_flow: ($) =>
      seq(
        choice(kwd("flowchart"), kwd("graph")),
        choice($._flowchart_direction, $._newline),
        optional($._flow_stmt_end),
        optional(seq(sep($._flow_stmt, $._flow_stmt_end), optional($._flow_stmt_end))),
      ),
    _flowchart_direction: ($) =>
      choice($.flowchart_direction_lr, $.flowchart_direction_rl, $.flowchart_direction_tb, $.flowchart_direction_bt),

    _flow_stmt: ($) =>
      choice(
        $.flow_stmt_vertice,
        $.stmt_style,
        $.stmt_link_style,
        $.stmt_class_def,
        $.stmt_class,
        $.stmt_click,
        $.flow_stmt_subgraph,
        $.flow_stmt_direction,
        $._accessibility,
      ),

    flow_stmt_direction: ($) => seq(kwd("direction"), $._flowchart_direction),

    flow_stmt_vertice: ($) => seq($.flow_node, repeat(seq(optional($.flow_link_id), $._flow_link, $.flow_node))),

    flow_node: ($) => sep($.flow_vertex, "&"),

    _flow_link: ($) => choice($.flow_link_simplelink, $.flow_link_arrowtext, $.flow_link_middletext),

    flow_link_simplelink: ($) => seq($.flow_link_arrow),
    flow_link_arrowtext: ($) => seq($.flow_link_arrow, "|", alias($._flow_pipe_text, $.flow_arrow_text), "|"),
    _flow_pipe_text: (_) => token(prec(1, /("[^"]*"|[^|"\n])+/)),
    flow_link_middletext: ($) => seq($.flow_link_arrow_start, $.flow_arrow_text, $.flow_link_arrow),
    flow_arrow_text: ($) => repeat1(choice($._quoted, /([^\s|"\-=.]|[\-=.][^\s|"\-=.>])+/, /[\-=.]/)),

    flow_vertex_id: ($) => $._flow_id,

    flow_vertex: ($) =>
      seq($.flow_vertex_id, optional($._flow_vertex_kind), optional($.shape_data), optional($._class_suffix)),
    _flow_vertex_kind: ($) =>
      choice(
        $.flow_vertex_square,
        $.flow_vertex_circle,
        $.flow_vertex_double_circle,
        $.flow_vertex_ellipse,
        $.flow_vertex_stadium,
        $.flow_vertex_subroutine,
        $.flow_vertex_rect,
        $.flow_vertex_cylinder,
        $.flow_vertex_round,
        $.flow_vertex_diamond,
        $.flow_vertex_hexagon,
        $.flow_vertex_odd,
        $.flow_vertex_trapezoid,
        $.flow_vertex_inv_trapezoid,
        $.flow_vertex_leanright,
        $.flow_vertex_leanleft,
      ),
    flow_vertex_square: ($) => seq("[", optional($._flow_text), "]"),
    flow_vertex_circle: ($) => seq("((", optional($._flow_text), "))"),
    flow_vertex_double_circle: ($) => seq("(((", $._flow_text, ")))"),
    flow_vertex_ellipse: ($) => seq("(-", $._flow_text, "-)"),
    flow_vertex_stadium: ($) => seq("([", $._flow_text, "])"),
    flow_vertex_subroutine: ($) => seq("[[", $._flow_text, "]]"),
    flow_vertex_rect: ($) => seq("[|", $._flow_text, "|]"),
    flow_vertex_cylinder: ($) => seq("[(", $._flow_text, ")]"),
    flow_vertex_round: ($) => seq("(", optional($._flow_text), ")"),
    flow_vertex_diamond: ($) => seq("{", $._flow_text, "}"),
    flow_vertex_hexagon: ($) => seq("{{", $._flow_text, "}}"),
    flow_vertex_odd: ($) => seq(">", $._flow_text, "]"),
    flow_vertex_trapezoid: ($) => seq("[/", $._flow_text, "\\]"),
    flow_vertex_inv_trapezoid: ($) => seq("[\\", $._flow_text, "/]"),
    flow_vertex_leanright: ($) => seq("[/", $._flow_text, "/]"),
    flow_vertex_leanleft: ($) => seq("[\\", $._flow_text, "\\]"),
    _flow_text: ($) => choice($.flow_text_literal, $.flow_text_quoted),

    flow_stmt_subgraph: ($) =>
      seq(
        "subgraph",
        optional(choice(seq($.flow_vertex_id, "[", alias($._flow_title, $.flow_vertex_text), "]"), $.flow_vertex_text)),
        choice(";", $._newline),
        optional($.flow_stmt_subgraph_inner),
        "end",
      ),
    flow_stmt_subgraph_inner: ($) => repeat1(seq($._flow_stmt, $._flow_stmt_end)),
    _flow_title: (_) => token(prec(1, /("[^"]*"|[^\]"\n])+/)),
    _flow_stmt_end: ($) => repeat1(choice($._newline, ";")),
    _newlines: ($) => repeat1($._newline),
    flow_vertex_text: ($) => choice($._quoted, repeat1(choice($._flow_id, /[^\s\[\];"\p{L}\p{N}_~!?]+/))),

    /// ER diagram
    diagram_er: ($) =>
      seq(kwd("erdiagram"), optional($._newlines), sep($._er_stmt, $._newlines), optional($._newlines)),

    _er_stmt: ($) =>
      choice(
        $.er_stmt_entity,
        $.er_stmt_entity_relation,
        $.er_stmt_entity_block,
        $.er_stmt_subgraph,
        $.flow_stmt_direction,
        $.stmt_class_def,
        $.stmt_class,
        $.stmt_style,
        $._accessibility,
      ),
    er_stmt_subgraph: ($) =>
      seq(
        "subgraph",
        optional(
          choice(
            seq($.flow_vertex_id, optseq("[", alias($._flow_title, $.flow_vertex_text), "]")),
            alias($._quoted, $.flow_vertex_text),
          ),
        ),
        $._newline,
        optional(seq(sep($._er_stmt, $._newlines), optional($._newlines))),
        "end",
      ),

    er_stmt_entity: ($) => $._er_entity,
    _er_entity: ($) => seq($.er_entity_name, optional($.er_entity_alias), optional($._class_suffix)),
    er_entity_alias: ($) => seq("[", alias($._flow_title, $.er_alias_text), "]"),

    er_stmt_entity_relation: ($) => seq($._er_entity, $.er_relation, $._er_entity, ":", $.er_role),
    er_entity_name: ($) => choice($._er_alphanum, $._er_word),
    er_relation: ($) => seq($._er_cardinarity, $._er_reltype, $._er_cardinarity),
    _er_cardinarity: ($) =>
      choice(
        $.er_cardinarity_zero_or_one,
        $.er_cardinarity_zero_or_more,
        $.er_cardinarity_one_or_more,
        $.er_cardinarity_only_one,
      ),
    _er_reltype: ($) => choice($.er_reltype_non_identifying, $.er_reltype_identifying),
    er_role: ($) => choice($._er_word, $._er_alphanum),

    er_stmt_entity_block: ($) =>
      seq($._er_entity, "{", optional($._newlines), optional($.er_stmt_entity_block_inner), "}"),

    er_stmt_entity_block_inner: ($) => repeat1($.er_attribute),

    er_attribute: ($) =>
      seq(
        $.er_attribute_type,
        $.er_attribute_name,
        optseq($._er_attribute_key_type, repeat(seq(",", $._er_attribute_key_type))),
        optional($.er_attribute_comment),
        optional($._newlines),
      ),

    er_attribute_type: ($) => $._er_attribute_word,
    er_attribute_name: ($) => $._er_attribute_word,

    _er_attribute_key_type: ($) =>
      choice($.er_attribute_key_type_pk, $.er_attribute_key_type_fk, $.er_attribute_key_type_uk),

    er_attribute_comment: ($) => $._er_word,

    // mindmap diagram (mmap)
    diagram_mindmap: ($) =>
      seq(
        reserved("mindmap"),
        $._newline,
        // repeat($.mmap_node),
        sep(choice($.mmap_node, $._accessibility), $._newlines),
        optional($._newlines),
      ),

    mmap_node: ($) =>
      seq(
        optional($._whitespace),
        $.mmap_node_id,
        optional(
          choice(
            $.mmap_node_square,
            $.mmap_node_rounded,
            $.mmap_node_circle,
            $.mmap_node_cloud,
            $.mmap_node_bang,
            $.mmap_node_hexagon,
          ),
        ),
        optional($.mmap_icon),
        optional($.mmap_class),
      ),

    mmap_node_id: ($) => $._mindmap_text,
    mmap_markdown: ($) => prec(1, seq($._md_start, alias(/[^`"]+/, $.md_text), $._md_end)),
    mmap_text: (_) => /[^"(){}\[\]\n\r][^(){}\[\]\n\r]*/,

    mmap_node_content: ($) => choice($.mmap_markdown, $.mmap_text, alias($._mmap_quoted, $.mmap_text)),
    _mmap_quoted: (_) => token(prec(1, /"[^"`]*"/)),

    mmap_node_square: ($) => seq("[", $.mmap_node_content, "]"),
    mmap_node_rounded: ($) => seq("(", $.mmap_node_content, ")"),
    mmap_node_circle: ($) => seq("((", $.mmap_node_content, "))"),
    mmap_node_cloud: ($) => seq(")", $.mmap_node_content, "("),
    mmap_node_bang: ($) => seq("))", $.mmap_node_content, "(("),
    mmap_node_hexagon: ($) => seq("{{", $.mmap_node_content, "}}"),

    mmap_class: (_) => seq(/\n?\s*:::/, /[_a-zA-Z0-9- ]+/),
    // experimental icon https://mermaid.js.org/syntax/mindmap.html#icons
    mmap_icon: (_) => seq(/\n?\s*::icon\(/, /[^)\n\r]+/, ")"),

    // packet diagram
    diagram_packet: ($) =>
      seq(
        choice(kwd("packet"), kwd("packet-beta")),
        repeat(seq(optional($._newline), choice($.packet_field, $.packet_title, $._accessibility))),
        // repeated $._newline allows comments with empty lines in between
        // to follow
        repeat($._newline),
      ),

    packet_title: ($) => seq("title", alias($._acc_line, $.title)),

    packet_field: ($) => seq($.packet_field_bits, ":", '"', $.packet_field_label, '"'),

    packet_field_bits: (_) => seq(optional("+"), /[0-9]+/, optional(seq("-", /[0-9]+/))),

    packet_field_label: (_) => /[^\n\r"]*/,

    ...tokensFunc,
  },
});

/// common functions
function kwd(word) {
  return alias(reserved(caseInsensitive(word)), word);
}

// Keywords that must be followed by a blank or end their line, so that a name such as `createOrder` or
// an actor `Box->>A` is not one.
function blankKwd(word) {
  return alias(token(new RegExp(`${caseInsensitive(word)}[ \\t]+`)), word);
}

function lineKwd(word) {
  return alias(token(new RegExp(`${caseInsensitive(word)}[ \\t\\r]*\\n([ \\t\\r]*\\n)*`)), word);
}

function reserved(regex) {
  return token(prec(1, new RegExp(regex)));
}

function caseInsensitive(word) {
  return word
    .split("")
    .map((letter) => `[${letter}${letter.toUpperCase()}]`)
    .join("");
}

function optseq(...args) {
  return optional(seq(...args));
}

function sep(rule, delimiter) {
  return seq(rule, repeat(seq(delimiter, rule)));
}
