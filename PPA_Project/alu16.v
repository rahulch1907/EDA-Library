// Independent, single-clock example for PPA sweeps. One result per rising edge.
// Drive op, a, b before the edge. Addition and subtraction wrap to 16 bits.
module alu16(input wire clk, input wire [15:0] a, b, input wire [2:0] op,
             output reg [15:0] y);
    always @(posedge clk) begin
        case (op)
            3'd0: y <= a + b;
            3'd1: y <= a - b;
            3'd2: y <= a & b;
            3'd3: y <= a | b;
            3'd4: y <= a ^ b;
            3'd5: y <= a << b[3:0];
            3'd6: y <= a >> b[3:0];
            3'd7: y <= {15'b0, a < b};
            default: y <= 16'b0;
        endcase
    end
endmodule
