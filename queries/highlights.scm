[
 "sequenceDiagram"
 "classDiagram"
 "classDiagram-v2"
 "stateDiagram"
 "stateDiagram-v2"
 "gantt"
 "pie"
 "flowchart"
 "graph"
 "erdiagram"

 "participant"
 "as"
 "activate"
 "deactivate"
 "note "
 "over"
 "link"
 "links"
 ; "left of"
 ; "right of"
 "properties"
 "details"
 "title"
 "loop"
 "rect"
 "opt"
 "alt"
 "else"
 "par"
 "and"
 "end"
 (sequence_stmt_autonumber)
 (note_placement_left)
 (note_placement_right)

 "class"

 "state "

 "dateformat"
 "inclusiveenddates"
 "topaxis"
 "axisformat"
 "includes"
 "excludes"
 "todaymarker"
 "title"
 "section"

 "direction"
 "subgraph"

 "packet"
 "packet-beta"

 "accTitle"
 "accDescr"
 "classDef"
 "style"
 "linkStyle"
 "click"
 "callback"
 "cssClass"
 "for"
 (state_stmt_scale)
 "namespace"
 "note"
 "critical"
 "option"
 "break"
 "box"
 "create"
 "destroy"
 "weekday"
 "weekend"
 "tickInterval"
 "displayMode"
 (diagram_type)

 ] @keyword

[
 (comment)
 ] @comment

[
 ":"
 (sequence_signal_plus_sign)
 (sequence_signal_minus_sign)

 (class_visibility_public)
 (class_visibility_private)
 (class_visibility_protected)
 (class_visibility_internal)

 (state_division)
 ] @punctuation.delimiter

[
 "("
 ")"
 "{"
 "}"
 "@{"
 ] @punctuation.bracket

[
 "-->"
 (solid_arrow)
 (dotted_arrow)
 (solid_open_arrow)
 (dotted_open_arrow)
 (solid_cross)
 (dotted_cross)
 (solid_point)
 (dotted_point)
 ] @operator

[
 (class_reltype_aggregation)
 (class_reltype_extension)
 (class_reltype_composition)
 (class_reltype_dependency)
 (class_linetype_solid)
 (class_linetype_dotted)
 "&"
 ] @operator

(sequence_actor) @field
(class_name) @field

(state_name) @field

(gantt_task_text) @field

[
 (class_annotation_line)
 (class_stmt_annotation)
 (class_generics)

 (state_annotation_fork)
 (state_annotation_join)
 (state_annotation_choice)
 ] @type

(directive) @include

(pie_label) @string
(pie_value) @float

[
(flowchart_direction_lr)
(flowchart_direction_rl)
(flowchart_direction_tb)
(flowchart_direction_bt)
 ] @constant

(class_stmt_direction [ "TB" "TD" "BT" "RL" "LR" ] @constant)

(flow_vertex_id) @field

[
 (flow_link_arrow)
 (flow_link_arrow_start)
 ] @operator

(flow_link_arrowtext "|" @punctuation.bracket)

(flow_vertex_square        [ "[" "]" ]   @punctuation.bracket )
(flow_vertex_circle        ["((" "))"]   @punctuation.bracket )
(flow_vertex_double_circle ["(((" ")))"] @punctuation.bracket )
(flow_vertex_ellipse       ["(-" "-)"]   @punctuation.bracket )
(flow_vertex_stadium       ["([" "])"]   @punctuation.bracket )
(flow_vertex_subroutine    ["[[" "]]"]   @punctuation.bracket )
(flow_vertex_rect          ["[|" "|]"]   @punctuation.bracket )
(flow_vertex_cylinder      ["[(" ")]"]   @punctuation.bracket )
(flow_vertex_round         ["(" ")"]     @punctuation.bracket )
(flow_vertex_diamond       ["{" "}"]     @punctuation.bracket )
(flow_vertex_hexagon       ["{{" "}}"]   @punctuation.bracket )
(flow_vertex_odd           [">" "]"]     @punctuation.bracket )
(flow_vertex_trapezoid     ["[/" "\\]"]  @punctuation.bracket )
(flow_vertex_inv_trapezoid ["[\\" "/]"]  @punctuation.bracket )
(flow_vertex_leanright     ["[/" "/]"]   @punctuation.bracket )
(flow_vertex_leanleft      ["[\\" "\\]"] @punctuation.bracket )

(flow_stmt_subgraph ["[" "]"] @punctuation.bracket )

[
 (er_cardinarity_zero_or_one)
 (er_cardinarity_zero_or_more)
 (er_cardinarity_one_or_more)
 (er_cardinarity_only_one)
 (er_reltype_non_identifying)
 (er_reltype_identifying)
 ] @operator

(er_entity_name) @field

(er_attribute_type) @type
(er_attribute_name) @field

[
 (er_attribute_key_type_pk)
 (er_attribute_key_type_fk)
 ] @keyword

(er_attribute_comment) @string

(packet_field_bits) @operator
(packet_field_label) @string

[
 (bidirectional_solid_arrow)
 (bidirectional_dotted_arrow)
 (class_reltype_lollipop)
 ] @operator

(flow_link_id) @label
(class_style_name) @type
(acc_text) @string
(style_text) @string
(note_content) @string
(er_attribute_key_type_uk) @keyword
