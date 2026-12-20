module rill_alu(input clk, input [15:0] a,b, input [1:0] op, output reg [15:0] y);
always @(posedge clk) begin
  case (op)
    0: y <= a + b;
    1: y <= a - b;
    2: y <= a ^ b;
    default: y <= a & b;
  endcase
end
endmodule
