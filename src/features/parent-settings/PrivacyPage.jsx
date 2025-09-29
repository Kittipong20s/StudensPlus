import React from "react";

export default function PrivacyPage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
      padding: '24px',
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
        color: 'white',
        borderRadius: '20px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 10px 25px rgba(236, 72, 153, 0.15)',
        position: 'relative',
        overflow: 'hidden',
        textAlign: 'center',
      }}>
        <div style={{
          position: 'absolute',
          top: -30,
          left: -30,
          width: 120,
          height: 120,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.5,
        }} />
        <div style={{
          position: 'absolute',
          bottom: -20,
          right: -20,
          width: 100,
          height: 100,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.3,
        }} />
        
        <div style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <div style={{
            width: 80,
            height: 80,
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 36,
            marginBottom: 20,
          }}>
            🛡️
          </div>
          <h1 style={{
            fontSize: 32,
            fontWeight: 700,
            margin: '0 0 12px 0',
            background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            ความเป็นส่วนตัว
          </h1>
          <p style={{
            fontSize: 16,
            margin: 0,
            opacity: 0.9,
            lineHeight: 1.5,
          }}>
            นโยบายและการปกป้องข้อมูลส่วนบุคคล
          </p>
        </div>
      </div>

      {/* PDPA Overview */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>📋</span>
          <h3 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1f2937',
            margin: 0,
          }}>พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล (PDPA)</h3>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #bfdbfe',
          marginBottom: 20,
        }}>
          <p style={{
            fontSize: 16,
            color: '#1e40af',
            lineHeight: 1.6,
            margin: 0,
            fontWeight: 500,
          }}>
            ระบบ StudentPlus ให้ความสำคัญกับการปกป้องข้อมูलส่วนบุคคลของผู้ใช้ 
            ตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562
          </p>
        </div>

        <div style={{
          display: 'grid',
          gap: 16,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
          }}>
            <span style={{ fontSize: 20, marginTop: 2 }}>🔒</span>
            <div>
              <h4 style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#1f2937',
                margin: '0 0 4px 0',
              }}>การเก็บรักษาข้อมูล</h4>
              <p style={{
                fontSize: 14,
                color: '#6b7280',
                lineHeight: 1.5,
                margin: 0,
              }}>
                เราเก็บรักษาข้อมูลส่วนบุคคลของคุณอย่างปลอดภัย โดยใช้มาตรการรักษาความปลอดภัยขั้นสูง
              </p>
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
          }}>
            <span style={{ fontSize: 20, marginTop: 2 }}>👥</span>
            <div>
              <h4 style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#1f2937',
                margin: '0 0 4px 0',
              }}>การเข้าถึงข้อมูล</h4>
              <p style={{
                fontSize: 14,
                color: '#6b7280',
                lineHeight: 1.5,
                margin: 0,
              }}>
                เฉพาะบุคลากรที่ได้รับอนุญาตเท่านั้นที่สามารถเข้าถึงข้อมูลส่วนบุคคลของคุณได้
              </p>
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
          }}>
            <span style={{ fontSize: 20, marginTop: 2 }}>🎯</span>
            <div>
              <h4 style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#1f2937',
                margin: '0 0 4px 0',
              }}>วัตถุประสงค์การใช้</h4>
              <p style={{
                fontSize: 14,
                color: '#6b7280',
                lineHeight: 1.5,
                margin: 0,
              }}>
                ข้อมูลของคุณจะถูกใช้เฉพาะเพื่อการให้บริการการศึกษาและการติดต่อสื่อสารเท่านั้น
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Data Collection */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>📊</span>
          <h3 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1f2937',
            margin: 0,
          }}>ข้อมูลที่เราเก็บรวบรวม</h3>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 16,
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
            borderRadius: '12px',
            padding: '16px',
            border: '1px solid #bbf7d0',
          }}>
            <h5 style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#166534',
              margin: '0 0 8px 0',
            }}>ข้อมูลส่วนตัว</h5>
            <ul style={{
              fontSize: 13,
              color: '#374151',
              lineHeight: 1.5,
              margin: 0,
              paddingLeft: 16,
            }}>
              <li>ชื่อ-นามสกุล ผู้ปกครอง</li>
              <li>หมายเลขโทรศัพท์</li>
              <li>อีเมล</li>
              <li>ที่อยู่</li>
            </ul>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
            borderRadius: '12px',
            padding: '16px',
            border: '1px solid #bbf7d0',
          }}>
            <h5 style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#166534',
              margin: '0 0 8px 0',
            }}>ข้อมูลการใช้งาน</h5>
            <ul style={{
              fontSize: 13,
              color: '#374151',
              lineHeight: 1.5,
              margin: 0,
              paddingLeft: 16,
            }}>
              <li>ประวัติการเข้าสู่ระบบ</li>
              <li>กิจกรรมการใช้งาน</li>
              <li>การตั้งค่าแอปพลิเคชัน</li>
              <li>ข้อมูลอุปกรณ์</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Your Rights */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>⚖️</span>
          <h3 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1f2937',
            margin: 0,
          }}>สิทธิของผู้ใช้ข้อมูล</h3>
        </div>

        <div style={{
          display: 'grid',
          gap: 16,
        }}>
          {[
            { icon: '👁️', title: 'สิทธิในการเข้าถึง', desc: 'ขอดูข้อมูลส่วนบุคคลที่เราเก็บรักษาไว้' },
            { icon: '✏️', title: 'สิทธิในการแก้ไข', desc: 'ขอแก้ไขข้อมูลที่ไม่ถูกต้องหรือไม่ครบถ้วน' },
            { icon: '🗑️', title: 'สิทธิในการลบ', desc: 'ขอลบข้อมูลส่วนบุคคลในกรณีที่ไม่จำเป็น' },
            { icon: '📤', title: 'สิทธิในการโอนย้าย', desc: 'ขอรับข้อมูลในรูปแบบที่สามารถอ่านได้' },
            { icon: '🚫', title: 'สิทธิในการคัดค้าน', desc: 'คัดค้านการประมวลผลข้อมูลในบางกรณี' },
          ].map((right, index) => (
            <div key={index} style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '12px',
              borderRadius: '8px',
              background: index % 2 === 0 ? '#f9fafb' : 'transparent',
            }}>
              <span style={{ fontSize: 20, marginTop: 2 }}>{right.icon}</span>
              <div>
                <h4 style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: '#1f2937',
                  margin: '0 0 4px 0',
                }}>{right.title}</h4>
                <p style={{
                  fontSize: 14,
                  color: '#6b7280',
                  lineHeight: 1.5,
                  margin: 0,
                }}>{right.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Information */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>📞</span>
          <h3 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1f2937',
            margin: 0,
          }}>ติดต่อเจ้าหน้าที่คุ้มครองข้อมูล</h3>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #fef3c7, #fed7aa)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #fbbf24',
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 16,
          }}>
            <div>
              <h5 style={{
                fontSize: 14,
                fontWeight: 600,
                color: '#92400e',
                margin: '0 0 8px 0',
              }}>เจ้าหน้าที่คุ้มครองข้อมูล (DPO)</h5>
              <p style={{
                fontSize: 13,
                color: '#78350f',
                margin: '0 0 4px 0',
              }}>📧 dpo@school.ac.th</p>
              <p style={{
                fontSize: 13,
                color: '#78350f',
                margin: 0,
              }}>📱 02-xxx-xxxx ต่อ 123</p>
            </div>

            <div>
              <h5 style={{
                fontSize: 14,
                fontWeight: 600,
                color: '#92400e',
                margin: '0 0 8px 0',
              }}>เวลาทำการ</h5>
              <p style={{
                fontSize: 13,
                color: '#78350f',
                margin: '0 0 4px 0',
              }}>📅 จันทร์ - ศุกร์</p>
              <p style={{
                fontSize: 13,
                color: '#78350f',
                margin: 0,
              }}>🕘 08:30 - 16:30 น.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Last Updated */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          marginBottom: 12,
        }}>
          <span style={{ fontSize: 16 }}>📅</span>
          <span style={{
            fontSize: 14,
            fontWeight: 600,
            color: '#6b7280',
          }}>อัปเดตล่าสุด: 13 กันยายน 2568</span>
        </div>
        <p style={{
          fontSize: 13,
          color: '#9ca3af',
          margin: 0,
          lineHeight: 1.5,
        }}>
          นโยบายนี้อาจมีการเปลี่ยนแปลงเป็นครั้งคราว กรุณาตรวจสอบเป็นระยะ
        </p>
      </div>
    </div>
  );
}