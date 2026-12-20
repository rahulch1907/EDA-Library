module tb_alu16;
  reg clk=0;
  reg [15:0] a,b;
  reg [2:0] op;
  wire [15:0] y;
  alu16 dut(.clk(clk),.a(a),.b(b),.op(op),.y(y));
  task check(input [2:0] k,input [15:0] lhs,rhs,expected);
    begin
      a=lhs; b=rhs; op=k;
      #4 clk=1; #1;
      if(y!==expected) $fatal(1,"op=%0d a=%h b=%h y=%h expected=%h",op,a,b,y,expected);
      #5 clk=0;
    end
  endtask
  initial begin
    check(0,16'hffff,1,0);
    check(1,0,1,16'hffff);
    check(2,16'h00ff,16'h0f0f,16'h000f);
    check(3,16'h00ff,16'h0f0f,16'h0fff);
    check(4,16'h00ff,16'h0f0f,16'h0ff0);
    check(5,1,15,16'h8000);
    check(6,16'h8000,15,1);
    check(7,16'h8000,1,0);
    check(7,1,16'h8000,1);
    $display("PASS 9 ALU vectors");
    $finish;
  end
endmodule
